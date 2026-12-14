import Matter from 'matter-js'
import { moverPosition, type Box, type Level } from '../shared/levels'
import type { Stroke } from '../shared/types'
import { paintLevel, type ActorDraw } from '../puzzle/paintLevel'
import { sfx } from '../audio/sfx'

const { Engine, Bodies, Body, Composite } = Matter
const W = 1600
const H = 900
const THICK = 36
const STEP = 20

function inStartZone(level: Level, x: number, y: number) {
  const dx = x - level.start.x
  const dy = y - level.start.y
  return dx * dx + dy * dy < 0.1 * 0.1
}

/** Pull a rough line onto a nearby platform top or edge so a 4-year-old's bridge connects. */
function snapPoint(terrain: Box[], x: number, y: number) {
  let best: { x: number; y: number; score: number } | null = null
  for (const box of terrain) {
    const left = box.x
    const right = box.x + box.w
    const top = box.y
    const over = x >= left - 0.05 && x <= right + 0.05
    const dy = Math.abs(y - top)
    if (!over || dy > 0.08) continue
    const inside = x >= left && x <= right
    const score = dy + (inside ? 0 : 0.02)
    const nx = inside ? x : x < left ? left : right
    if (!best || score < best.score) best = { x: nx, y: top + 0.012, score }
  }
  return best ? { x: best.x, y: best.y } : { x, y }
}

function soften(level: Level, strokes: Stroke[]) {
  const ink: Array<{ x: number; y: number }[]> = []
  for (const stroke of strokes) {
    const points = stroke.points
      .filter((point) => !inStartZone(level, point.x, point.y))
      .map((point) => snapPoint(level.terrain, point.x, point.y))
    const kept: Array<{ x: number; y: number }> = []
    for (const point of points) {
      const prev = kept[kept.length - 1]
      if (prev && Math.hypot(point.x - prev.x, point.y - prev.y) < 0.01) continue
      kept.push(point)
    }
    if (kept.length >= 2) ink.push(kept)
  }
  return ink
}

export function startPuzzle(
  canvas: HTMLCanvasElement,
  level: Level,
  strokes: Stroke[],
  hooks: { onFail: () => void; onSuccess: () => void; fails: () => number },
) {
  const engine = Engine.create({ gravity: { x: 0, y: 1.05 } })
  let alive = true
  let won = false
  let finished = false
  let face: ActorDraw['face'] = 'happy'
  let faceUntil = 0
  let raf = 0
  let last = performance.now()
  let failTimer = 0
  const feet: Array<{ x: number; y: number }> = []
  let stoppedFor = 0
  const inkBodies: Matter.Body[] = []
  const collected = new Set<number>()
  const moverBodies = (level.movers ?? []).map((mover) => {
    const spot = moverPosition(mover, 0)
    const body = Bodies.circle(spot.x * W, spot.y * H, mover.kind === 'boulder' ? 34 : 26, {
      isStatic: true,
      friction: 0.02,
      label: 'mover',
    })
    Composite.add(engine.world, body)
    return { mover, body }
  })

  const addBox = (box: Level['terrain'][number], label: string) => {
    const body = Bodies.rectangle((box.x + box.w / 2) * W, (box.y + box.h / 2) * H, box.w * W, box.h * H, {
      isStatic: true,
      friction: 0.4,
      label,
    })
    Composite.add(engine.world, body)
  }
  for (const box of level.terrain) addBox(box, 'ground')

  for (const points of soften(level, strokes)) {
    for (let i = 1; i < points.length; i += 1) {
      const a = points[i - 1]
      const b = points[i]
      const x1 = a.x * W
      const y1 = a.y * H + THICK * 0.35
      const x2 = b.x * W
      const y2 = b.y * H + THICK * 0.35
      const dx = x2 - x1
      const dy = y2 - y1
      const len = Math.hypot(dx, dy)
      if (len < 6) continue
      const body = Bodies.rectangle((x1 + x2) / 2, (y1 + y2) / 2, len + 18, THICK, {
        isStatic: true,
        friction: 0.02,
        restitution: 0,
        chamfer: { radius: 10 },
        label: 'ink',
      })
      Body.setAngle(body, Math.atan2(dy, dx))
      Composite.add(engine.world, body)
      inkBodies.push(body)
    }
  }

  const actor = Bodies.circle(level.start.x * W, level.start.y * H, level.actor === 'boulder' ? 30 : 24, {
    friction: 0.02,
    frictionAir: level.actor === 'ball' ? 0.012 : 0.02,
    restitution: 0.02,
    density: level.actor === 'boulder' ? 0.004 : 0.002,
    label: 'actor',
  })
  Composite.add(engine.world, actor)
  if (level.actor === 'boulder') Body.setVelocity(actor, { x: 3.2, y: 0.2 })

  const stepUp = (push: number) => {
    const radius = actor.circleRadius || 24
    const bottom = actor.position.y + radius
    let lip = 0
    for (const body of inkBodies) {
      if (body.bounds.max.x < actor.position.x - 6) continue
      if (body.bounds.min.x > actor.position.x + radius + 28) continue
      const rise = bottom - body.bounds.min.y
      if (rise > 1 && rise <= STEP) lip = Math.max(lip, rise)
    }
    if (lip < 2) return false
    Body.setPosition(actor, { x: actor.position.x + Math.sign(push || 1) * 12, y: actor.position.y - lip - 4 })
    Body.setVelocity(actor, { x: push, y: 0 })
    return true
  }

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    canvas.width = Math.max(1, Math.floor(canvas.clientWidth * dpr))
    canvas.height = Math.max(1, Math.floor(canvas.clientHeight * dpr))
  }
  const observer = new ResizeObserver(() => resize())
  observer.observe(canvas)
  resize()

  const fail = (now: number) => {
    if (finished) return
    finished = true
    face = 'silly'
    faceUntil = now + 900
    sfx.boing()
    failTimer = window.setTimeout(() => {
      if (alive) hooks.onFail()
    }, 560)
  }

  const frame = (now: number) => {
    if (!alive) return
    const dt = Math.min(32, now - last)
    last = now
    if (!won && !finished) {
      for (const item of moverBodies) {
        const spot = moverPosition(item.mover, now)
        Body.setPosition(item.body, { x: spot.x * W, y: spot.y * H })
        Body.setVelocity(item.body, { x: 0, y: 0 })
      }
      const nx0 = actor.position.x / W
      const ny0 = actor.position.y / H
      const goalDist = Math.hypot(nx0 - level.goalAt.x, ny0 - level.goalAt.y)
      const push = level.precision && goalDist < level.win * 2.4 ? 0 : level.motor * 1.15
      if ((level.actor === 'ball' || level.actor === 'critter') && push > 0) {
        const flat = Math.abs(actor.velocity.y) < (level.actor === 'ball' ? 2.2 : 2.6)
        if (flat && Math.abs(actor.velocity.x) < push * 0.45) stepUp(push)
        if (flat) {
          const vx = level.actor === 'ball' ? Math.max(actor.velocity.x, push) : push
          Body.setVelocity(actor, { x: vx, y: actor.velocity.y })
        }
      }
      Engine.update(engine, dt)
      const nx = actor.position.x / W
      const ny = actor.position.y / H
      for (let i = 0; i < (level.collect?.length ?? 0); i += 1) {
        const star = level.collect?.[i]
        if (star && Math.hypot(nx - star.x, ny - star.y) < 0.075) collected.add(i)
      }
      const haveStars = collected.size >= (level.collect?.length ?? 0)
      const reached = haveStars && Math.hypot(nx - level.goalAt.x, ny - level.goalAt.y) < level.win
      const resting = Math.hypot(actor.velocity.x, actor.velocity.y) < 1.15
      if (level.precision && reached && resting) {
        stoppedFor += dt
        if (stoppedFor > 420) {
          won = true
          face = 'wow'
          sfx.fanfare()
          hooks.onSuccess()
        }
      } else if (!level.precision && reached && level.actor !== 'boulder') {
        won = true
        face = 'wow'
        sfx.fanfare()
        hooks.onSuccess()
      } else if (level.actor === 'boulder') {
        if (nx > (level.blockX ?? 0.8)) fail(now)
        else if (Math.hypot(actor.velocity.x, actor.velocity.y) < 0.35 && nx > 0.3) {
          stoppedFor += dt
          if (stoppedFor > 450) {
            won = true
            face = 'wow'
            sfx.fanfare()
            hooks.onSuccess()
          }
        } else stoppedFor = 0
      } else if (ny > level.dangerY || nx > 1.05 || nx < -0.05) {
        fail(now)
      } else if (Math.abs(actor.velocity.y) < 0.8 && feet.length < 24) {
        feet.push({ x: nx - 0.03, y: ny + 0.04 })
        if (feet.length > 18) feet.shift()
      }
    }
    const ctx = canvas.getContext('2d')
    if (ctx) {
      const scale = Math.min(canvas.width / W, canvas.height / H)
      const ox = (canvas.width - W * scale) / 2
      const oy = (canvas.height - H * scale) / 2
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.fillStyle = '#8fd4ff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.setTransform(scale, 0, 0, scale, ox, oy)
      paintLevel(
        ctx,
        W,
        H,
        level,
        strokes,
        {
          x: actor.position.x / W,
          y: actor.position.y / H,
          face: now < faceUntil ? 'silly' : face,
          angle: actor.angle * 0.25,
        },
        hooks.fails(),
        feet,
        now,
        collected,
      )
    }
    canvas.dataset.outcome = won ? 'win' : finished || now < faceUntil ? 'fall' : 'run'
    raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame)

  return {
    stop() {
      alive = false
      window.clearTimeout(failTimer)
      cancelAnimationFrame(raf)
      observer.disconnect()
      Composite.clear(engine.world, false)
      Engine.clear(engine)
    },
  }
}
