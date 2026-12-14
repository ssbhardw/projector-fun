import Matter from 'matter-js'
import type { MarblePiece } from '../shared/types'
import { starsForLayout } from '../shared/presets'
import { sfx } from '../audio/sfx'

const { Engine, Bodies, Body, Composite, Events } = Matter

const WORLD_W = 1600
const WORLD_H = 900

interface Spark {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  color: string
}

interface Ripple {
  x: number
  y: number
  life: number
}

interface StarBody {
  body: Matter.Body
  x: number
  y: number
  alive: boolean
}

const MARBLE_COLORS = ['#ff5d73', '#ff9f1c', '#ffe66d', '#7ae582', '#4cc9f0', '#b388ff', '#ff8fab', '#fff4d6']

export interface MarbleGame {
  sync: (pieces: MarblePiece[], starLayout: string) => void
  drop: (burst: boolean) => void
  destroy: () => void
}

export function createMarbleGame(canvas: HTMLCanvasElement): MarbleGame {
  const engine = Engine.create({ gravity: { x: 0, y: 1.15 } })
  const pieces = new Map<string, Matter.Body>()
  const marbleColors = new WeakMap<Matter.Body, string>()
  const lastChime = new WeakMap<Matter.Body, number>()
  const marbles: Matter.Body[] = []
  let stars: StarBody[] = []
  let starLayout = ''
  let sparks: Spark[] = []
  let ripples: Ripple[] = []
  let raf = 0
  let last = performance.now()
  let cheer = ''
  let cheerUntil = 0
  let alive = true

  const wall = (x: number, y: number, w: number, h: number) =>
    Bodies.rectangle(x, y, w, h, { isStatic: true, friction: 0.04, label: 'wall' })

  const rail = (x: number, y: number, angle: number) =>
    Bodies.rectangle(x, y, 540, 28, {
      isStatic: true,
      angle,
      friction: 0.02,
      restitution: 0.2,
      label: 'rail',
    })

  const goal = Bodies.rectangle(800, 842, 230, 70, { isStatic: true, isSensor: true, label: 'goal' })
  Composite.add(engine.world, [
    wall(WORLD_W / 2, 24, WORLD_W, 48),
    wall(24, WORLD_H / 2, 48, WORLD_H),
    wall(WORLD_W - 24, WORLD_H / 2, 48, WORLD_H),
    wall(WORLD_W / 2, WORLD_H - 24, WORLD_W, 48),
    rail(470, 748, 0.4),
    rail(1130, 748, -0.4),
    goal,
  ])

  const rebuildStars = (layout: string) => {
    for (const star of stars) Composite.remove(engine.world, star.body)
    stars = starsForLayout(layout).map((spot) => {
      const body = Bodies.circle(spot.x * WORLD_W, spot.y * WORLD_H, 28, {
        isStatic: true,
        isSensor: true,
        label: 'star',
      })
      Composite.add(engine.world, body)
      return { body, x: spot.x * WORLD_W, y: spot.y * WORLD_H, alive: true }
    })
  }

  const addPieceBody = (piece: MarblePiece) => {
    const x = piece.x * WORLD_W
    const y = piece.y * WORLD_H
    let body: Matter.Body
    if (piece.kind === 'bumper') {
      body = Bodies.circle(x, y, 42, { isStatic: true, restitution: 1.15, label: 'bumper' })
    } else if (piece.kind === 'spinner') {
      body = Bodies.rectangle(x, y, 220, 22, { isStatic: true, restitution: 0.9, friction: 0.01, label: 'spinner' })
    } else {
      const angle = piece.kind === 'ramp-right' ? 0.42 : -0.42
      body = Bodies.rectangle(x, y, 500, 26, { isStatic: true, angle, friction: 0.02, restitution: 0.25, label: 'ramp' })
    }
    Composite.add(engine.world, body)
    pieces.set(piece.id, body)
  }

  const clearMarbles = () => {
    for (const marble of marbles) Composite.remove(engine.world, marble)
    marbles.length = 0
  }

  const burstAt = (x: number, y: number, color: string) => {
    for (let i = 0; i < 18; i += 1) {
      const angle = (i / 18) * Math.PI * 2
      const speed = 2 + Math.random() * 4
      sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1, color })
    }
  }

  Events.on(engine, 'collisionStart', (event) => {
    for (const pair of event.pairs) {
      const marble = pair.bodyA.label === 'marble' ? pair.bodyA : pair.bodyB.label === 'marble' ? pair.bodyB : null
      if (!marble) continue
      const other = marble === pair.bodyA ? pair.bodyB : pair.bodyA
      const support = pair.collision.supports[0]
      if (support) ripples.push({ x: support.x, y: support.y, life: 1 })
      if (other.label === 'star') {
        const star = stars.find((item) => item.body === other && item.alive)
        if (star) {
          star.alive = false
          Composite.remove(engine.world, star.body)
          burstAt(star.x, star.y, '#ffe56b')
          sfx.chime()
          if (stars.every((item) => !item.alive) && stars.length > 0) {
            cheer = 'All the stars!'
            cheerUntil = performance.now() + 2200
            sfx.fanfare()
          }
        }
        continue
      }
      if (other.label === 'goal') {
        burstAt(marble.position.x, marble.position.y, marbleColors.get(marble) ?? '#fff4d6')
        cheer = 'Treasure!'
        cheerUntil = performance.now() + 1600
        sfx.fanfare()
        Composite.remove(engine.world, marble)
        const index = marbles.indexOf(marble)
        if (index >= 0) marbles.splice(index, 1)
        continue
      }
      const now = performance.now()
      const previous = lastChime.get(marble) ?? 0
      if (now - previous > 90) {
        lastChime.set(marble, now)
        sfx.chime()
      }
    }
  })

  const spawn = (x: number, color: string) => {
    if (marbles.length > 36) {
      const old = marbles.shift()
      if (old) Composite.remove(engine.world, old)
    }
    const marble = Bodies.circle(x, 70, 16, {
      restitution: 0.68,
      friction: 0.008,
      frictionAir: 0.012,
      density: 0.002,
      label: 'marble',
    })
    Body.setVelocity(marble, { x: (Math.random() - 0.5) * 2, y: 1.5 })
    marbleColors.set(marble, color)
    Composite.add(engine.world, marble)
    marbles.push(marble)
  }

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const width = Math.max(1, canvas.clientWidth)
    const height = Math.max(1, canvas.clientHeight)
    canvas.width = Math.floor(width * dpr)
    canvas.height = Math.floor(height * dpr)
  }
  const observer = new ResizeObserver(() => resize())
  observer.observe(canvas)
  resize()

  const render = () => {
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const scale = Math.min(canvas.width / WORLD_W, canvas.height / WORLD_H)
    const offsetX = (canvas.width - WORLD_W * scale) / 2
    const offsetY = (canvas.height - WORLD_H * scale) / 2
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    const sky = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
    sky.addColorStop(0, '#24124d')
    sky.addColorStop(0.5, '#3a1870')
    sky.addColorStop(1, '#14244f')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY)

    ctx.fillStyle = 'rgba(255,255,255,0.04)'
    for (let i = 0; i < 18; i += 1) {
      ctx.beginPath()
      ctx.arc(120 + ((i * 180) % 1400), 80 + ((i * 90) % 700), 40 + (i % 4) * 12, 0, Math.PI * 2)
      ctx.fill()
    }

    drawChest(ctx, 800, 808)
    for (const body of Composite.allBodies(engine.world)) {
      if (body.label === 'rail' || body.label === 'ramp' || body.label === 'spinner') drawSlab(ctx, body, body.label === 'spinner' ? '#d6ff70' : '#ff7ad9')
      if (body.label === 'bumper') drawBumper(ctx, body.position.x, body.position.y)
    }

    const now = performance.now()
    for (const star of stars) {
      if (!star.alive) continue
      drawStar(ctx, star.x, star.y, 26, now / 500 + star.x)
    }

    for (const marble of marbles) {
      drawMarble(ctx, marble.position.x, marble.position.y, 16, marbleColors.get(marble) ?? '#ffffff')
    }

    ripples = ripples.filter((ripple) => ripple.life > 0)
    for (const ripple of ripples) {
      ripple.life -= 0.03
      ctx.beginPath()
      ctx.arc(ripple.x, ripple.y, (1 - ripple.life) * 36 + 8, 0, Math.PI * 2)
      ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, ripple.life)})`
      ctx.lineWidth = 3
      ctx.stroke()
    }

    sparks = sparks.filter((spark) => spark.life > 0)
    for (const spark of sparks) {
      spark.x += spark.vx
      spark.y += spark.vy
      spark.vy += 0.08
      spark.life -= 0.02
      ctx.globalAlpha = Math.max(0, spark.life)
      ctx.fillStyle = spark.color
      ctx.beginPath()
      ctx.arc(spark.x, spark.y, 4, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = 1
    }

    if (cheer && now < cheerUntil) {
      ctx.fillStyle = '#fff8ef'
      ctx.font = '700 64px Fredoka, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(cheer, 800, 150)
    }

    canvas.dataset.balls = String(marbles.length)
    canvas.dataset.stars = String(stars.filter((star) => star.alive).length)
  }

  const frame = (now: number) => {
    if (!alive) return
    const dt = Math.min(32, now - last)
    last = now
    for (const body of pieces.values()) {
      if (body.label === 'spinner') Body.setAngle(body, body.angle + dt * 0.0011)
    }
    Engine.update(engine, dt)
    for (const marble of [...marbles]) {
      const speed = Math.hypot(marble.velocity.x, marble.velocity.y)
      if (speed > 18) Body.setVelocity(marble, { x: (marble.velocity.x / speed) * 18, y: (marble.velocity.y / speed) * 18 })
      if (marble.position.y > WORLD_H + 40) {
        Composite.remove(engine.world, marble)
        const index = marbles.indexOf(marble)
        if (index >= 0) marbles.splice(index, 1)
      }
    }
    render()
    raf = requestAnimationFrame(frame)
  }
  render()
  raf = requestAnimationFrame(frame)

  return {
    sync(nextPieces, nextLayout) {
      if (nextLayout !== starLayout) {
        starLayout = nextLayout
        rebuildStars(nextLayout)
        clearMarbles()
      }
      const nextIds = new Set(nextPieces.map((piece) => piece.id))
      for (const [id, body] of pieces) {
        if (!nextIds.has(id)) {
          Composite.remove(engine.world, body)
          pieces.delete(id)
        }
      }
      for (const piece of nextPieces) {
        if (!pieces.has(piece.id)) addPieceBody(piece)
      }
    },
    drop(burst) {
      if (burst) {
        for (let i = 0; i < 8; i += 1) spawn(220 + i * 160, MARBLE_COLORS[i % MARBLE_COLORS.length])
      } else {
        spawn(520 + Math.random() * 560, MARBLE_COLORS[Math.floor(Math.random() * MARBLE_COLORS.length)])
      }
    },
    destroy() {
      alive = false
      cancelAnimationFrame(raf)
      observer.disconnect()
      Events.off(engine, 'collisionStart')
      Composite.clear(engine.world, false)
      Engine.clear(engine)
    },
  }
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

function drawSlab(ctx: CanvasRenderingContext2D, body: Matter.Body, color: string) {
  const width = body.label === 'spinner' ? 220 : body.label === 'rail' ? 540 : 500
  const height = body.label === 'spinner' ? 22 : 26
  ctx.save()
  ctx.translate(body.position.x, body.position.y)
  ctx.rotate(body.angle)
  ctx.fillStyle = 'rgba(255,255,255,0.18)'
  roundRect(ctx, -width / 2 - 8, -height / 2 - 8, width + 16, height + 16, 18)
  ctx.fill()
  const gradient = ctx.createLinearGradient(0, -height, 0, height)
  gradient.addColorStop(0, '#fff8ef')
  gradient.addColorStop(0.45, color)
  gradient.addColorStop(1, '#24160f')
  ctx.fillStyle = gradient
  roundRect(ctx, -width / 2, -height / 2, width, height, 14)
  ctx.fill()
  if (body.label === 'spinner') {
    ctx.fillStyle = '#24160f'
    ctx.beginPath()
    ctx.arc(0, 0, 10, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

function drawBumper(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const gradient = ctx.createRadialGradient(x - 10, y - 12, 4, x, y, 42)
  gradient.addColorStop(0, '#ffffff')
  gradient.addColorStop(0.45, '#7af0ff')
  gradient.addColorStop(1, '#3a86ff')
  ctx.beginPath()
  ctx.arc(x, y, 42, 0, Math.PI * 2)
  ctx.fillStyle = gradient
  ctx.fill()
  ctx.lineWidth = 6
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'
  ctx.stroke()
}

function drawStar(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, spin: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(spin)
  ctx.beginPath()
  for (let i = 0; i < 5; i += 1) {
    const outer = -Math.PI / 2 + (i * 2 * Math.PI) / 5
    const inner = outer + Math.PI / 5
    ctx.lineTo(Math.cos(outer) * radius, Math.sin(outer) * radius)
    ctx.lineTo(Math.cos(inner) * radius * 0.45, Math.sin(inner) * radius * 0.45)
  }
  ctx.closePath()
  ctx.fillStyle = '#ffe56b'
  ctx.strokeStyle = '#fff8ef'
  ctx.lineWidth = 4
  ctx.fill()
  ctx.stroke()
  ctx.restore()
}

function drawMarble(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string) {
  ctx.beginPath()
  ctx.arc(x, y, radius + 8, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(255,255,255,0.14)'
  ctx.fill()
  const gradient = ctx.createRadialGradient(x - 5, y - 6, 2, x, y, radius)
  gradient.addColorStop(0, '#ffffff')
  gradient.addColorStop(0.35, color)
  gradient.addColorStop(1, '#24160f')
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.fillStyle = gradient
  ctx.fill()
}

function drawChest(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.fillStyle = 'rgba(255, 214, 102, 0.25)'
  ctx.beginPath()
  ctx.ellipse(0, 10, 120, 46, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#ffb703'
  roundRect(ctx, -90, -10, 180, 70, 12)
  ctx.fill()
  ctx.fillStyle = '#fb8500'
  roundRect(ctx, -90, -36, 180, 36, 16)
  ctx.fill()
  ctx.fillStyle = '#ffe8a3'
  ctx.fillRect(-16, -4, 32, 28)
  ctx.fillStyle = '#24160f'
  ctx.beginPath()
  ctx.arc(0, 12, 6, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}
