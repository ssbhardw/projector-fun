import { useCallback, useEffect, useRef, useState } from 'react'
import { defaultState, hydrateState, reduce } from '../shared/state'
import type { Action, NetMsg, Peers, RoomState } from '../shared/types'
import { cloudEnabled, connectCloudRoom } from './cloudRoom'

export type LinkStatus = 'connecting' | 'live' | 'local'

function storedClientId(): string {
  const key = 'pf-client'
  const saved = sessionStorage.getItem(key)
  if (saved) return saved
  const id = Math.random().toString(36).slice(2, 10)
  sessionStorage.setItem(key, id)
  return id
}

export function resolveRoom(role: 'wall' | 'tablet'): string {
  const params = new URLSearchParams(window.location.search)
  const query = params.get('room')
  if (query && /^[A-Za-z0-9]{4}$/.test(query)) return query.toUpperCase()
  if (role === 'tablet') return ''
  const saved = sessionStorage.getItem('pf-wall-room')
  if (saved && /^[A-Z0-9]{4}$/.test(saved)) {
    params.set('room', saved)
    window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`)
    return saved
  }
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 4; i += 1) code += alphabet[Math.floor(Math.random() * alphabet.length)]
  sessionStorage.setItem('pf-wall-room', code)
  params.set('room', code)
  window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`)
  return code
}

function uid(): string {
  return Math.random().toString(36).slice(2, 10)
}

export function useRoom(room: string, role: 'wall' | 'tablet', onDrop?: (burst: boolean) => void, onMunch?: () => void) {
  const [state, setState] = useState<RoomState>(defaultState)
  const [link, setLink] = useState<LinkStatus>('connecting')
  const [peers, setPeers] = useState<Peers>({ walls: 0, tablets: 0 })
  const stateRef = useRef(state)
  stateRef.current = state
  const onDropRef = useRef(onDrop)
  onDropRef.current = onDrop
  const onMunchRef = useRef(onMunch)
  onMunchRef.current = onMunch
  const sendRef = useRef<(action: Action) => void>(() => {})
  const seenRef = useRef(new Set<string>())

  const remember = useCallback((mid: string) => {
    const seen = seenRef.current
    if (seen.has(mid)) return false
    seen.add(mid)
    if (seen.size > 300) {
      const first = seen.values().next().value
      if (first) seen.delete(first)
    }
    return true
  }, [])

  useEffect(() => {
    if (cloudEnabled()) {
      const cloud = connectCloudRoom({
        room,
        role,
        clientId: storedClientId(),
        onReplace: (next) => setState(hydrateState(next)),
        onLink: setLink,
        onPeers: setPeers,
        onDrop: (burst) => onDropRef.current?.(burst),
        onMunch: () => onMunchRef.current?.(),
      })
      sendRef.current = cloud.send
      return () => cloud.close()
    }

    let closed = false
    let wsOpen = false
    let decided = false
    const queue: NetMsg[] = []
    const me = storedClientId()
    let socket: WebSocket | null = null
    let channel: BroadcastChannel | null = null
    try {
      channel = new BroadcastChannel(`pf:${room}`)
    } catch {
      channel = null
    }

    const applyNet = (msg: NetMsg) => {
      if (msg.type === 'snapshot') {
        setState(hydrateState(msg.state))
        setPeers(msg.peers)
        return
      }
      if (msg.type === 'peers') {
        setPeers(msg.peers)
        return
      }
      if (msg.type === 'request-snapshot') {
        if (role === 'wall' && msg.clientId !== me && channel && !wsOpen) {
          const snap: NetMsg = {
            type: 'snapshot',
            state: stateRef.current,
            peers: { walls: 1, tablets: 1 },
          }
          channel.postMessage(snap)
        }
        return
      }
      if (!remember(msg.mid)) return
      if (msg.clientId === me) return
      if (msg.action.type === 'munch-start') {
        if (role === 'wall') onMunchRef.current?.()
        return
      }
      if (msg.action.type === 'marble-drop') {
        if (role === 'wall') onDropRef.current?.(msg.action.burst)
        return
      }
      setState((current) => reduce(current, msg.action))
    }

    const deliver = (msg: NetMsg) => {
      if (wsOpen && socket && socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(msg))
      else channel?.postMessage(msg)
    }

    const flush = () => {
      for (const msg of queue) deliver(msg)
      queue.length = 0
    }

    if (channel) {
      channel.onmessage = (event: MessageEvent<NetMsg>) => {
        if (wsOpen || !event.data || typeof event.data !== 'object') return
        applyNet(event.data)
      }
    }

    const proto = window.location.protocol === 'https:' ? 'wss' : 'ws'
    try {
      socket = new WebSocket(`${proto}://${window.location.host}/ws?room=${encodeURIComponent(room)}&role=${role}&clientId=${encodeURIComponent(me)}`)
      socket.onopen = () => {
        wsOpen = true
        decided = true
        if (!closed) setLink('live')
        flush()
        socket?.send(JSON.stringify({ type: 'request-snapshot', mid: uid(), clientId: me } satisfies NetMsg))
      }
      socket.onmessage = (event) => {
        try {
          applyNet(JSON.parse(String(event.data)) as NetMsg)
        } catch {
          /* ignore malformed frames */
        }
      }
      socket.onclose = () => {
        wsOpen = false
        if (closed) return
        setLink('local')
        if (!decided) {
          decided = true
          flush()
        }
      }
      socket.onerror = () => {
        if (!closed) setLink('local')
      }
    } catch {
      decided = true
      setLink('local')
    }

    const fallbackTimer = window.setTimeout(() => {
      if (closed || wsOpen) return
      decided = true
      setLink('local')
      flush()
      channel?.postMessage({ type: 'request-snapshot', mid: uid(), clientId: me } satisfies NetMsg)
    }, 900)

    sendRef.current = (action: Action) => {
      const mid = uid()
      remember(mid)
      if (action.type === 'munch-start') {
        if (role === 'wall') onMunchRef.current?.()
      } else if (action.type === 'marble-drop') {
        if (role === 'wall') onDropRef.current?.(action.burst)
      } else {
        setState((current) => reduce(current, action))
      }
      const msg: NetMsg = { type: 'action', mid, clientId: me, action }
      if (!decided) queue.push(msg)
      else deliver(msg)
    }

    return () => {
      closed = true
      window.clearTimeout(fallbackTimer)
      socket?.close()
      channel?.close()
    }
  }, [remember, role, room])

  const send = useCallback((action: Action) => {
    sendRef.current(action)
  }, [])

  return { state, send, link, peers }
}
