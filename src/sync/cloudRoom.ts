import { createClient, type RealtimeChannel, type SupabaseClient } from '@supabase/supabase-js'
import { defaultState, reduce } from '../shared/state'
import type { Action, Creature, Peers, RoomState, Solution } from '../shared/types'

interface RoomRow {
  code: string
  mode: RoomState['mode']
  world: RoomState['world']
  adventure_index: number
  adventure_phase: RoomState['adventurePhase']
  adventure_strokes: RoomState['adventureStrokes']
  adventure_fails: number
  adventure_stars?: number
  last_solution: Solution | null
  pieces: RoomState['pieces']
  preset: string
  star_layout: string
}

interface CreatureRow {
  id: string
  room: string
  template: Creature['template']
  kind: Creature['kind']
  image: string
  glow?: string | null
  created_at?: string
}

let client: SupabaseClient | null = null

export function cloudEnabled(): boolean {
  return Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY)
}

function supabase(): SupabaseClient {
  const url = import.meta.env.VITE_SUPABASE_URL
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY
  if (!url || !key) throw new Error('Supabase is not configured')
  if (!client) {
    client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  }
  return client
}

function toState(room: RoomRow, creatures: CreatureRow[]): RoomState {
  return {
    mode: room.mode,
    world: room.world,
    adventureIndex: room.adventure_index,
    adventurePhase: room.adventure_phase,
    adventureStrokes: room.adventure_strokes ?? [],
    adventureFails: room.adventure_fails ?? 0,
    adventureStars: room.adventure_stars === 2 || room.adventure_stars === 3 ? room.adventure_stars : 1,
    lastSolution: room.last_solution,
    pieces: room.pieces ?? [],
    preset: room.preset,
    starLayout: room.star_layout,
    creatures: creatures.map((creature) => ({
      id: creature.id,
      template: creature.template,
      kind: creature.kind,
      image: creature.image,
      createdAt: creature.created_at ? Date.parse(creature.created_at) : Date.now(),
      color: creature.glow || undefined,
    })),
  }
}

function roomRow(code: string, state: RoomState): RoomRow & { updated_at: string } {
  return {
    code,
    mode: state.mode,
    world: state.world,
    adventure_index: state.adventureIndex,
    adventure_phase: state.adventurePhase,
    adventure_strokes: state.adventureStrokes,
    adventure_fails: state.adventureFails,
    adventure_stars: state.adventureStars,
    last_solution: state.lastSolution,
    pieces: state.pieces,
    preset: state.preset,
    star_layout: state.starLayout,
    updated_at: new Date().toISOString(),
  }
}

export function connectCloudRoom(opts: {
  room: string
  role: 'wall' | 'tablet'
  clientId: string
  onReplace: (state: RoomState) => void
  onLink: (link: 'connecting' | 'live' | 'local') => void
  onPeers: (peers: Peers) => void
  onDrop: (burst: boolean) => void
  onMunch?: () => void
}): { send: (action: Action) => void; close: () => void } {
  const db = supabase()
  let local = defaultState()
  let hydrated = false
  let closed = false
  const buffer: Array<() => void> = []
  const channel: RealtimeChannel = db.channel(`pf:${opts.room}`, {
    config: { presence: { key: opts.clientId }, broadcast: { self: false } },
  })

  const publish = (next: RoomState) => {
    local = next
    opts.onReplace(next)
  }

  const enqueue = (fn: () => void) => {
    if (!hydrated) buffer.push(fn)
    else fn()
  }

  const countPeers = () => {
    const presence = channel.presenceState() as Record<string, Array<{ role?: string }>>
    let walls = 0
    let tablets = 0
    for (const entries of Object.values(presence)) {
      for (const entry of entries) {
        if (entry.role === 'tablet') tablets += 1
        else walls += 1
      }
    }
    opts.onPeers({ walls, tablets })
  }

  channel.on('presence', { event: 'sync' }, countPeers)
  channel.on('broadcast', { event: 'munch' }, () => {
    if (opts.role !== 'wall') return
    opts.onMunch?.()
  })
  channel.on('broadcast', { event: 'drop' }, ({ payload }) => {
    if (opts.role !== 'wall') return
    const burst = Boolean((payload as { burst?: boolean } | undefined)?.burst)
    opts.onDrop(burst)
  })
  channel.on('postgres_changes', { event: '*', schema: 'public', table: 'pf_rooms', filter: `code=eq.${opts.room}` }, (payload) => {
    if (payload.eventType === 'DELETE') return
    const row = payload.new as RoomRow
    enqueue(() => {
      local = { ...toState(row, []), creatures: local.creatures }
      opts.onReplace(local)
    })
  })
  channel.on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'pf_creatures', filter: `room=eq.${opts.room}` }, (payload) => {
    const row = payload.new as CreatureRow
    enqueue(() => {
      if (local.creatures.some((creature) => creature.id === row.id)) return
      local = {
        ...local,
        creatures: [
          ...local.creatures,
          {
            id: row.id,
            template: row.template,
            kind: row.kind,
            image: row.image,
            createdAt: row.created_at ? Date.parse(row.created_at) : Date.now(),
            color: row.glow || undefined,
          },
        ].slice(-28),
      }
      opts.onReplace(local)
    })
  })
  channel.on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'pf_creatures', filter: `room=eq.${opts.room}` }, (payload) => {
    const id = (payload.old as { id?: string }).id
    if (!id) return
    enqueue(() => {
      local = { ...local, creatures: local.creatures.filter((creature) => creature.id !== id) }
      opts.onReplace(local)
    })
  })

  const persist = async (prev: RoomState, next: RoomState) => {
    const { error } = await db.from('pf_rooms').upsert(roomRow(opts.room, next))
    if (error) throw error
    const prevIds = new Set(prev.creatures.map((creature) => creature.id))
    const nextIds = new Set(next.creatures.map((creature) => creature.id))
    for (const creature of next.creatures) {
      if (prevIds.has(creature.id)) continue
      const { error: insertError } = await db.from('pf_creatures').insert({
        id: creature.id,
        room: opts.room,
        template: creature.template,
        kind: creature.kind,
        image: creature.image,
        glow: creature.color ?? null,
      })
      if (insertError && insertError.code !== '23505') throw insertError
    }
    const removed = prev.creatures.filter((creature) => !nextIds.has(creature.id)).map((creature) => creature.id)
    if (removed.length > 0) {
      const { error: deleteError } = await db.from('pf_creatures').delete().in('id', removed)
      if (deleteError) throw deleteError
    }
  }

  const hydrate = async () => {
    const { data: room, error: roomError } = await db.from('pf_rooms').select('*').eq('code', opts.room).maybeSingle()
    if (roomError) throw roomError
    const { data: creatures, error: creatureError } = await db
      .from('pf_creatures')
      .select('*')
      .eq('room', opts.room)
      .order('created_at', { ascending: true })
    if (creatureError) throw creatureError
    if (room) {
      publish(toState(room as RoomRow, (creatures ?? []) as CreatureRow[]))
    } else {
      publish(defaultState())
      const { error } = await db.from('pf_rooms').insert({ code: opts.room })
      if (error && error.code !== '23505') throw error
    }
    hydrated = true
    for (const fn of buffer) fn()
    buffer.length = 0
  }

  channel.subscribe((status) => {
    if (closed) return
    if (status === 'SUBSCRIBED') {
      opts.onLink('live')
      void channel.track({ role: opts.role, clientId: opts.clientId })
      void hydrate().catch((error: unknown) => {
        console.error(error)
        opts.onLink('local')
      })
    } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
      opts.onLink('local')
    }
  })

  return {
    send(action: Action) {
      if (action.type === 'munch-start') {
        if (opts.role === 'wall') opts.onMunch?.()
        void channel.send({ type: 'broadcast', event: 'munch', payload: { from: opts.clientId } })
        return
      }
      if (action.type === 'marble-drop') {
        if (opts.role === 'wall') opts.onDrop(action.burst)
        void channel.send({ type: 'broadcast', event: 'drop', payload: { burst: action.burst, from: opts.clientId } })
        return
      }
      const prev = local
      const next = reduce(prev, action)
      publish(next)
      void persist(prev, next).catch((error: unknown) => {
        console.error(error)
        opts.onLink('local')
      })
    },
    close() {
      closed = true
      void db.removeChannel(channel)
    },
  }
}
