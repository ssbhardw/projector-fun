import type { Stroke } from '../shared/types'
import { levelAt, moverPosition, type Level } from '../shared/levels'

export interface ActorDraw {
  x: number
  y: number
  face: 'happy' | 'silly' | 'wow'
  angle: number
}

export function paintLevel(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  level: Level,
  strokes: Stroke[],
  actor: ActorDraw | null,
  fails: number,
  footsteps: Array<{ x: number; y: number }>,
  time = 0,
  collected?: Set<number>,
) {
  ctx.clearRect(0, 0, width, height)
  const sky = ctx.createLinearGradient(0, 0, 0, height)
  sky.addColorStop(0, '#8fd4ff')
  sky.addColorStop(1, '#d8f3dc')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = 'rgba(255,255,255,0.8)'
  ctx.beginPath()
  ctx.ellipse(width * 0.2, height * 0.16, 70, 28, 0, 0, Math.PI * 2)
  ctx.ellipse(width * 0.78, height * 0.12, 54, 22, 0, 0, Math.PI * 2)
  ctx.fill()

  for (const step of footsteps) {
    ctx.fillStyle = 'rgba(36, 22, 15, 0.35)'
    ctx.beginPath()
    ctx.ellipse(step.x * width, step.y * height, 10, 6, 0, 0, Math.PI * 2)
    ctx.fill()
  }

  if (fails >= 2) {
    ctx.save()
    ctx.setLineDash([10, 10])
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'
    ctx.lineWidth = 6
    ctx.strokeRect(level.hint.x * width, level.hint.y * height, level.hint.w * width, level.hint.h * height)
    ctx.restore()
  }

  for (const box of level.terrain) {
    const x = box.x * width
    const y = box.y * height
    const w = box.w * width
    const h = box.h * height
    ctx.fillStyle = '#7dce73'
    roundRect(ctx, x, y, w, h, 12)
    ctx.fill()
    ctx.fillStyle = '#c48b63'
    ctx.fillRect(x, y, w, Math.max(8, h * 0.28))
  }

  drawGoal(ctx, level.goal, level.goalAt.x * width, level.goalAt.y * height)
  level.collect?.forEach((gem, index) => {
    if (collected?.has(index)) return
    ctx.save()
    ctx.translate(gem.x * width, gem.y * height)
    ctx.fillStyle = '#ffe566'
    star(ctx, 22)
    ctx.fill()
    ctx.lineWidth = 4
    ctx.strokeStyle = '#24160f'
    ctx.stroke()
    ctx.restore()
  })
  for (const mover of level.movers ?? []) {
    const spot = moverPosition(mover, time)
    ctx.save()
    ctx.translate(spot.x * width, spot.y * height)
    if (mover.kind === 'pendulum') {
      ctx.strokeStyle = '#24160f'
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.moveTo((mover.x - spot.x) * width, (mover.y - spot.y) * height)
      ctx.lineTo(0, 0)
      ctx.stroke()
    }
    ctx.fillStyle = mover.kind === 'boulder' ? '#8d6a4a' : '#5d6b7a'
    ctx.beginPath()
    ctx.arc(0, 0, mover.kind === 'boulder' ? 28 : 20, 0, Math.PI * 2)
    ctx.fill()
    ctx.lineWidth = 4
    ctx.strokeStyle = '#24160f'
    ctx.stroke()
    ctx.restore()
  }

  for (const stroke of strokes) {
    if (stroke.points.length < 2) continue
    ctx.strokeStyle = stroke.color
    ctx.lineWidth = Math.max(18, width * 0.028)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(stroke.points[0].x * width, stroke.points[0].y * height)
    for (const point of stroke.points.slice(1)) ctx.lineTo(point.x * width, point.y * height)
    ctx.stroke()
  }

  if (actor) drawActor(ctx, level.actor, actor, width, height)
}

export function paintLevelIndex(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  index: number,
  strokes: Stroke[],
  fails: number,
  stars: 1 | 2 | 3 = 1,
  time = 0,
) {
  const level = levelAt(index, stars)
  const actor: ActorDraw = { x: level.start.x, y: level.start.y, face: 'happy', angle: 0 }
  paintLevel(ctx, width, height, level, strokes, actor, fails, [], time)
}

function drawGoal(ctx: CanvasRenderingContext2D, kind: Level['goal'], x: number, y: number) {
  ctx.save()
  ctx.translate(x, y)
  if (kind === 'star' || kind === 'cheese') {
    ctx.fillStyle = kind === 'cheese' ? '#ffd166' : '#ffe566'
    star(ctx, 28)
    ctx.fill()
    ctx.strokeStyle = '#24160f'
    ctx.lineWidth = 3
    ctx.stroke()
  } else if (kind === 'home') {
    ctx.fillStyle = '#ff8fab'
    ctx.fillRect(-22, -8, 44, 32)
    ctx.fillStyle = '#ff5d73'
    ctx.beginPath()
    ctx.moveTo(-28, -8)
    ctx.lineTo(0, -30)
    ctx.lineTo(28, -8)
    ctx.fill()
  } else if (kind === 'flower') {
    ctx.fillStyle = '#7dce73'
    ctx.fillRect(-3, 0, 6, 26)
    ctx.fillStyle = '#ff5d8f'
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath()
      ctx.arc(Math.cos((i / 5) * Math.PI * 2) * 12, Math.sin((i / 5) * Math.PI * 2) * 12 - 8, 8, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.fillStyle = '#ffd166'
    ctx.beginPath()
    ctx.arc(0, -8, 6, 0, Math.PI * 2)
    ctx.fill()
  } else if (kind === 'basket') {
    ctx.fillStyle = '#c48b63'
    ctx.beginPath()
    ctx.moveTo(-26, -6)
    ctx.lineTo(26, -6)
    ctx.lineTo(18, 22)
    ctx.lineTo(-18, 22)
    ctx.fill()
    ctx.strokeStyle = '#24160f'
    ctx.lineWidth = 3
    ctx.stroke()
  } else {
    ctx.fillStyle = '#ffd6a5'
    ctx.beginPath()
    ctx.arc(0, 0, 18, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#24160f'
    ctx.beginPath()
    ctx.arc(-6, -2, 2.5, 0, Math.PI * 2)
    ctx.arc(6, -2, 2.5, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

function drawActor(
  ctx: CanvasRenderingContext2D,
  kind: Level['actor'],
  actor: ActorDraw,
  width: number,
  height: number,
) {
  const x = actor.x * width
  const y = actor.y * height
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(actor.angle)
  if (kind === 'critter') {
    ctx.fillStyle = '#ff8fab'
    ctx.beginPath()
    ctx.ellipse(0, 0, 26, 20, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#ff5d8f'
    ctx.beginPath()
    ctx.ellipse(-12, -16, 7, 10, -0.4, 0, Math.PI * 2)
    ctx.ellipse(12, -16, 7, 10, 0.4, 0, Math.PI * 2)
    ctx.fill()
    face(ctx, actor.face)
  } else {
    const color = kind === 'boulder' ? '#8d99ae' : '#4cc9f0'
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(0, 0, kind === 'boulder' ? 28 : 20, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'
    ctx.lineWidth = 3
    ctx.stroke()
    if (kind !== 'boulder') face(ctx, actor.face)
  }
  ctx.restore()
}

function face(ctx: CanvasRenderingContext2D, mood: ActorDraw['face']) {
  ctx.fillStyle = '#24160f'
  if (mood === 'silly') {
    ctx.fillRect(-10, -4, 6, 3)
    ctx.fillRect(4, -4, 6, 3)
    ctx.beginPath()
    ctx.arc(0, 8, 5, 0, Math.PI * 2)
    ctx.fill()
  } else if (mood === 'wow') {
    ctx.beginPath()
    ctx.arc(-7, -2, 3, 0, Math.PI * 2)
    ctx.arc(7, -2, 3, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(0, 8, 4, 0, Math.PI * 2)
    ctx.fill()
  } else {
    ctx.beginPath()
    ctx.arc(-7, -2, 2.4, 0, Math.PI * 2)
    ctx.arc(7, -2, 2.4, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#24160f'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(0, 4, 6, 0.15, Math.PI - 0.15)
    ctx.stroke()
  }
}

function star(ctx: CanvasRenderingContext2D, radius: number) {
  ctx.beginPath()
  for (let i = 0; i < 5; i += 1) {
    const outer = -Math.PI / 2 + (i * 2 * Math.PI) / 5
    const inner = outer + Math.PI / 5
    ctx.lineTo(Math.cos(outer) * radius, Math.sin(outer) * radius)
    ctx.lineTo(Math.cos(inner) * radius * 0.45, Math.sin(inner) * radius * 0.45)
  }
  ctx.closePath()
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
