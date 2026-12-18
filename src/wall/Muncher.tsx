import { useEffect, useRef } from 'react'
import { sfx } from '../audio/sfx'
import { kidVoice } from '../audio/voice'

export interface MuncherApi {
  /** Screen positions of the kids' drawings currently on the wall. */
  spots: () => Array<{ id: string; x: number; y: number }>
  /** Ids of drawings still in the room (including ones not drawn yet). */
  ids: () => string[]
  eat: (id: string) => void
}

type Crumb = { x: number; y: number; vx: number; vy: number; life: number; color: string; r: number }

const CRUMB_COLORS = ['#ffe566', '#ff8fab', '#7ae582', '#fff', '#3ec6ff', '#ffb347']

/**
 * A goofy, friendly muncher that waddles in, gobbles each of the kids' drawings ("nom nom!"),
 * then wiggles, says bye-bye and pops away. World buddies are never touched.
 */
export function Muncher({ api, runKey, onDone }: { api: MuncherApi; runKey: number; onDone: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const apiRef = useRef(api)
  apiRef.current = api
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let alive = true
    let raf = 0
    const W = () => canvas.clientWidth || window.innerWidth
    const H = () => canvas.clientHeight || window.innerHeight
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.floor(W() * dpr)
      canvas.height = Math.floor(H() * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const R = Math.max(46, Math.min(W(), H()) * 0.085)
    let x = -R * 2
    let y = H() * 0.55
    let face = 1
    let mouth = 0.12 // 0 closed .. 1 wide open
    let scale = 0.2
    let squash = 1
    let phase: 'enter' | 'seek' | 'chomp' | 'look' | 'bye' | 'gone' = 'enter'
    let phaseAt = performance.now()
    let target: { id: string; x: number; y: number } | null = null
    let eaten = 0
    let lookDir = 1
    const crumbs: Crumb[] = []
    const eatenIds = new Set<string>()
    let last = performance.now()
    let chew = 0
    const noms = ['Nom nom!', 'Om nom nom!', 'Yum yum!', 'Munch munch!']

    const start = phaseAt
    kidVoice.say(['Here comes Munch!', 'Nom nom!'], { delayMs: 200 })
    sfx.hop()

    const burst = (bx: number, by: number, n = 16) => {
      for (let i = 0; i < n; i += 1) {
        const a = Math.random() * Math.PI * 2
        const sp = 80 + Math.random() * 220
        crumbs.push({ x: bx, y: by, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, life: 1, color: CRUMB_COLORS[i % CRUMB_COLORS.length], r: 4 + Math.random() * 6 })
      }
    }

    const nom = () => {
      sfx.munch()
      kidVoice.say(noms[eaten % noms.length], { interrupt: true })
    }

    const frame = (now: number) => {
      if (!alive) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const t = (now - phaseAt) / 1000
      const speed = Math.max(260, W() * 0.26)
      scale += ((phase === 'bye' && t > 0.9 ? 0 : 1) - scale) * Math.min(1, dt * 6)
      squash += (1 - squash) * Math.min(1, dt * 8)

      if (phase === 'enter') {
        x += speed * 1.1 * dt
        mouth = 0.15 + 0.25 * Math.abs(Math.sin(now / 140))
        if (x >= W() * 0.16 || t > 2.5) {
          phase = 'seek'
          phaseAt = now
        }
      } else if (phase === 'seek') {
        const spots = apiRef.current.spots().filter((s) => !eatenIds.has(s.id))
        if (!target || !spots.some((s) => s.id === target?.id)) {
          target = null
          let best = Infinity
          for (const s of spots) {
            const d = Math.hypot(s.x - x, s.y - y)
            if (d < best) {
              best = d
              target = s
            }
          }
        } else {
          target = spots.find((s) => s.id === target?.id) ?? target
        }
        if (!target) {
          // Nothing visible: either all eaten, or the wall was already clean.
          if (apiRef.current.ids().filter((id) => !eatenIds.has(id)).length === 0 || t > 4) {
            phase = eaten > 0 ? 'bye' : 'look'
            phaseAt = now
            if (eaten > 0) {
              kidVoice.say(['All clean!', 'Bye-bye!'], { delayMs: 250 })
              sfx.sparkle()
              burst(x, y, 22)
            }
          }
        } else {
          const dx = target.x - x
          const dy = target.y - y
          const d = Math.hypot(dx, dy)
          if (Math.abs(dx) > 4) face = dx > 0 ? 1 : -1
          mouth = 0.2 + 0.45 * Math.abs(Math.sin(now / 110))
          if (d < R * 0.95) {
            phase = 'chomp'
            phaseAt = now
            chew = 0
          } else {
            const step = Math.min(d, speed * dt)
            x += (dx / d) * step
            y += (dy / d) * step
          }
        }
      } else if (phase === 'chomp') {
        // open wide, snap shut three times
        const k = t / 0.9
        mouth = k < 0.3 ? 0.2 + (k / 0.3) * 0.8 : Math.abs(Math.cos((k - 0.3) * Math.PI * 3.2))
        if (chew === 0 && t > 0.3) {
          chew = 1
          nom()
        }
        if (chew === 1 && t > 0.55 && target) {
          chew = 2
          eatenIds.add(target.id)
          apiRef.current.eat(target.id)
          eaten += 1
          burst(target.x, target.y, 18)
          squash = 1.22
          sfx.munch()
        }
        if (t > 0.95) {
          target = null
          phase = 'seek'
          phaseAt = now
        }
      } else if (phase === 'look') {
        // Empty wall: look left, look right, giggle, and go.
        if (t < 0.7) lookDir = -1
        else if (t < 1.5) lookDir = 1
        else lookDir = 0
        face += ((lookDir || face) - face) * Math.min(1, dt * 8)
        mouth = 0.1 + 0.1 * Math.abs(Math.sin(now / 200))
        if (t > 0.2 && chew === 0) {
          chew = 1
        }
        if (t > 2.1) {
          phase = 'bye'
          phaseAt = now
          kidVoice.say(['All clean!', 'Bye-bye!'], { delayMs: 100 })
          sfx.giggle()
          burst(x, y, 18)
        }
      } else if (phase === 'bye') {
        mouth = 0.25 + 0.15 * Math.sin(now / 120)
        if (t > 1.9 && phase === 'bye') {
          phase = 'gone'
          burst(x, y, 14)
          sfx.poof()
        }
      }

      // crumbs
      for (const c of crumbs) {
        c.x += c.vx * dt
        c.y += c.vy * dt
        c.vy += 420 * dt
        c.life -= dt * 1.1
      }
      for (let i = crumbs.length - 1; i >= 0; i -= 1) if (crumbs[i].life <= 0) crumbs.splice(i, 1)

      // draw
      ctx.clearRect(0, 0, W(), H())
      for (const c of crumbs) {
        ctx.globalAlpha = Math.max(0, c.life)
        ctx.fillStyle = c.color
        ctx.beginPath()
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
      if (phase !== 'gone' && scale > 0.03) {
        const bob = Math.sin(now / 130) * R * 0.08
        const wiggle = phase === 'bye' ? Math.sin(now / 70) * 0.25 : 0
        ctx.save()
        ctx.translate(x, y + bob)
        ctx.rotate(wiggle)
        ctx.scale(scale * squash * (face >= 0 ? 1 : -1) * Math.max(0.6, Math.abs(face)), scale / squash)
        drawMuncher(ctx, R, mouth, now)
        ctx.restore()
      }
      canvas.dataset.phase = phase
      canvas.dataset.eaten = String(eaten)
      canvas.dataset.x = String(Math.round(x))

      if (phase === 'gone' && crumbs.length === 0) {
        canvas.dataset.phase = 'done'
        doneRef.current()
        return
      }
      if (now - start > 90000) {
        doneRef.current()
        return
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => {
      alive = false
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [runKey])

  return <canvas ref={canvasRef} className="muncher-canvas" data-testid="muncher" data-phase="enter" aria-hidden="true" />
}

function drawMuncher(ctx: CanvasRenderingContext2D, R: number, mouth: number, now: number) {
  const open = Math.max(0.04, Math.min(1, mouth)) * 0.62 // radians half-angle
  // feet
  ctx.fillStyle = '#7b4bd6'
  const step = Math.sin(now / 110) * R * 0.12
  for (const fx of [-0.45, 0.35]) {
    ctx.beginPath()
    ctx.ellipse(fx * R + (fx < 0 ? step : -step), R * 0.92, R * 0.26, R * 0.16, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.lineWidth = R * 0.06
    ctx.strokeStyle = '#24160f'
    ctx.stroke()
  }
  // body with a wedge mouth facing right
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.arc(0, 0, R, open, Math.PI * 2 - open)
  ctx.closePath()
  ctx.fillStyle = '#9b6bff'
  ctx.fill()
  ctx.lineWidth = R * 0.08
  ctx.strokeStyle = '#24160f'
  ctx.lineJoin = 'round'
  ctx.stroke()
  // tongue
  if (open > 0.2) {
    ctx.fillStyle = '#ff7aa2'
    ctx.beginPath()
    ctx.ellipse(R * 0.25, R * 0.18, R * 0.3, R * 0.13, 0.3, 0, Math.PI * 2)
    ctx.fill()
  }
  // little teeth
  ctx.fillStyle = '#fffdf8'
  ctx.beginPath()
  ctx.moveTo(R * 0.62, -Math.sin(open) * R * 0.62 - R * 0.02)
  ctx.lineTo(R * 0.5, -Math.sin(open) * R * 0.62 + R * 0.16)
  ctx.lineTo(R * 0.4, -Math.sin(open) * R * 0.62 - R * 0.02)
  ctx.fill()
  // belly spot
  ctx.fillStyle = 'rgba(255,255,255,0.22)'
  ctx.beginPath()
  ctx.ellipse(-R * 0.25, R * 0.35, R * 0.38, R * 0.25, -0.3, 0, Math.PI * 2)
  ctx.fill()
  // eye
  ctx.fillStyle = '#fffdf8'
  ctx.beginPath()
  ctx.ellipse(R * 0.12, -R * 0.45, R * 0.24, R * 0.28, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.lineWidth = R * 0.05
  ctx.stroke()
  ctx.fillStyle = '#24160f'
  ctx.beginPath()
  ctx.arc(R * 0.2, -R * 0.43, R * 0.12, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.arc(R * 0.24, -R * 0.48, R * 0.045, 0, Math.PI * 2)
  ctx.fill()
  // cheek
  ctx.fillStyle = 'rgba(255, 140, 170, 0.75)'
  ctx.beginPath()
  ctx.ellipse(-R * 0.35, -R * 0.05, R * 0.16, R * 0.1, 0, 0, Math.PI * 2)
  ctx.fill()
  // curl on top
  ctx.strokeStyle = '#24160f'
  ctx.lineWidth = R * 0.07
  ctx.beginPath()
  ctx.moveTo(-R * 0.1, -R * 0.98)
  ctx.quadraticCurveTo(-R * 0.05, -R * 1.35, -R * 0.3, -R * 1.25)
  ctx.stroke()
}
