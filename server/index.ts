import express from 'express'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { WebSocketServer, type WebSocket } from 'ws'
import { defaultState, reduce, sanitizeAction } from '../src/shared/state'
import type { NetMsg, Peers, RoomState } from '../src/shared/types'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const port = Number(process.env.PORT) || 5173
const isProd = process.env.NODE_ENV === 'production'

interface ClientMeta {
  room: string
  role: 'wall' | 'tablet'
  clientId: string
}

interface Room {
  state: RoomState
  clients: Set<WebSocket>
  timer?: ReturnType<typeof setTimeout>
}

const rooms = new Map<string, Room>()
const metas = new Map<WebSocket, ClientMeta>()

function roomCode(raw: string | null): string {
  const cleaned = (raw || 'PLAY').toUpperCase().replace(/[^A-Z0-9]/g, '')
  return (cleaned + 'PLAY').slice(0, 4)
}

function getRoom(code: string): Room {
  let room = rooms.get(code)
  if (!room) {
    room = { state: defaultState(), clients: new Set() }
    rooms.set(code, room)
  }
  if (room.timer) {
    clearTimeout(room.timer)
    room.timer = undefined
  }
  return room
}

function peersOf(room: Room): Peers {
  let walls = 0
  let tablets = 0
  for (const client of room.clients) {
    const meta = metas.get(client)
    if (meta?.role === 'tablet') tablets += 1
    else walls += 1
  }
  return { walls, tablets }
}

function send(socket: WebSocket, msg: NetMsg) {
  if (socket.readyState === socket.OPEN) socket.send(JSON.stringify(msg))
}

function broadcast(room: Room, msg: NetMsg, except?: WebSocket) {
  const data = JSON.stringify(msg)
  for (const client of room.clients) {
    if (client !== except && client.readyState === client.OPEN) client.send(data)
  }
}

function scheduleCleanup(code: string) {
  const room = rooms.get(code)
  if (!room || room.clients.size > 0) return
  room.timer = setTimeout(() => {
    if (room.clients.size === 0) rooms.delete(code)
  }, 10 * 60 * 1000)
}

function lanOrigin(listenPort: number): string {
  const nets = os.networkInterfaces()
  for (const addrs of Object.values(nets)) {
    for (const addr of addrs ?? []) {
      if (addr.family === 'IPv4' && !addr.internal) return `http://${addr.address}:${listenPort}`
    }
  }
  return `http://localhost:${listenPort}`
}

const app = express()
app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})
app.get('/api/host', (_req, res) => {
  res.json({ url: lanOrigin(port) })
})

const server = http.createServer(app)
const wss = new WebSocketServer({ noServer: true, maxPayload: 800_000 })

server.on('upgrade', (request, socket, head) => {
  const url = new URL(request.url || '/', 'http://localhost')
  if (url.pathname !== '/ws') return
  wss.handleUpgrade(request, socket, head, (ws) => {
    wss.emit('connection', ws, request)
  })
})

wss.on('connection', (socket, request) => {
  const url = new URL(request.url || '/', 'http://localhost')
  const code = roomCode(url.searchParams.get('room'))
  const role = url.searchParams.get('role') === 'tablet' ? 'tablet' : 'wall'
  const clientId = (url.searchParams.get('clientId') || 'anon').slice(0, 40)
  const room = getRoom(code)
  const meta: ClientMeta = { room: code, role, clientId }
  metas.set(socket, meta)
  room.clients.add(socket)
  send(socket, { type: 'snapshot', state: room.state, peers: peersOf(room) })
  broadcast(room, { type: 'peers', peers: peersOf(room) })

  socket.on('message', (data) => {
    let parsed: unknown
    try {
      parsed = JSON.parse(data.toString())
    } catch {
      return
    }
    const msg = parsed as Partial<NetMsg>
    if (msg.type === 'request-snapshot') {
      send(socket, { type: 'snapshot', state: room.state, peers: peersOf(room) })
      return
    }
    if (msg.type !== 'action') return
    const action = sanitizeAction(msg.action)
    if (!action) return
    const mid = typeof msg.mid === 'string' ? msg.mid.slice(0, 40) : Math.random().toString(36).slice(2)
    const from = typeof msg.clientId === 'string' ? msg.clientId.slice(0, 40) : clientId
    room.state = reduce(room.state, action)
    broadcast(room, { type: 'action', mid, clientId: from, action }, socket)
  })

  socket.on('close', () => {
    room.clients.delete(socket)
    metas.delete(socket)
    broadcast(room, { type: 'peers', peers: peersOf(room) })
    scheduleCleanup(code)
  })
})

if (isProd) {
  const dist = path.join(root, 'dist')
  app.use(express.static(dist, { index: false }))
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) {
      next()
      return
    }
    res.sendFile(path.join(dist, 'index.html'))
  })
} else {
  const { createServer: createViteServer } = await import('vite')
  const vite = await createViteServer({
    root,
    appType: 'spa',
    server: {
      middlewareMode: true,
      hmr: { server },
    },
  })
  app.use(vite.middlewares)
}

server.listen(port, '0.0.0.0', () => {
  const lan = lanOrigin(port)
  console.log(`Projector Fun ready`)
  console.log(`  This machine:  http://localhost:${port}`)
  console.log(`  Tablets & TV:  ${lan}`)
  console.log(`  Wall:          ${lan}/wall`)
  console.log(`  Tablet:        ${lan}/draw`)
  console.log(`  Split demo:    ${lan}/demo`)
})
