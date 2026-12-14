import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type PointerEvent } from 'react'
import type { Stroke } from '../shared/types'
import type { Stars } from '../shared/stars'
import { inkBudget, levelAt, strokeLength } from '../shared/levels'
import { paintLevelIndex } from '../puzzle/paintLevel'

const W = 960
const H = 540

export interface AdventurePadHandle {
  takeStrokes: () => Stroke[]
  clearLocal: () => void
}

export const AdventurePad = forwardRef<
  AdventurePadHandle,
  { index: number; strokes: Stroke[]; fails: number; color: string; stars: Stars }
>(function AdventurePad({ index, strokes, fails, color, stars }, ref) {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const local = useRef<Stroke[]>([])
    const drawing = useRef<Stroke | null>(null)
    const [poof, setPoof] = useState(false)
    const [inkLeft, setInkLeft] = useState(1)
    const prevFails = useRef(fails)
    const level = levelAt(index, stars)
    const budget = inkBudget(level)

    const usedLength = () => {
      const drawn = [...(strokes ?? []), ...local.current]
      const moving = drawing.current ? [drawing.current] : []
      return [...drawn, ...moving].reduce((sum, stroke) => sum + strokeLength(stroke.points), 0)
    }

    useImperativeHandle(ref, () => ({
      takeStrokes: () => {
        const taken = local.current
        local.current = []
        return taken
      },
      clearLocal: () => {
        local.current = []
        drawing.current = null
        redraw()
      },
    }))

    useEffect(() => {
      if (fails > prevFails.current) {
        setPoof(true)
        const timer = window.setTimeout(() => setPoof(false), 800)
        prevFails.current = fails
        return () => window.clearTimeout(timer)
      }
      prevFails.current = fails
    }, [fails])

    const redraw = () => {
      const canvas = canvasRef.current
      const ctx = canvas?.getContext('2d')
      if (!canvas || !ctx) return
      const all = [...(strokes ?? []), ...local.current]
      if (drawing.current && drawing.current.points.length > 1) all.push(drawing.current)
      paintLevelIndex(ctx, W, H, index, all, fails, stars, performance.now())
      const left = budget === Number.POSITIVE_INFINITY ? 1 : Math.max(0, 1 - usedLength() / budget)
      setInkLeft((current) => (Math.abs(current - left) < 0.015 ? current : left))
    }

    useEffect(() => {
      redraw()
    })

    useEffect(() => {
      if (!level.movers?.length) return
      let raf = 0
      const loop = () => {
        redraw()
        raf = requestAnimationFrame(loop)
      }
      raf = requestAnimationFrame(loop)
      return () => cancelAnimationFrame(raf)
    }, [level.id, strokes, fails, stars])

    const point = (event: PointerEvent<HTMLCanvasElement>) => {
      const rect = event.currentTarget.getBoundingClientRect()
      if (rect.width === 0) return null
      return {
        x: Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)),
        y: Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)),
      }
    }

    return (
      <div className="puzzle-frame">
        {budget < Number.POSITIVE_INFINITY && (
          <div className="ink-bar" data-testid="ink-bar" data-left={inkLeft.toFixed(2)}>
            <span style={{ width: `${Math.round(inkLeft * 100)}%` }} />
          </div>
        )}
        <canvas
          ref={canvasRef}
          className="puzzle-input"
          data-testid="puzzle-pad"
          width={W}
          height={H}
          onPointerDown={(event) => {
            const spot = point(event)
            if (!spot) return
            event.currentTarget.setPointerCapture(event.pointerId)
            drawing.current = { id: `s_${Date.now().toString(36)}`, color, points: [spot] }
          }}
          onPointerMove={(event) => {
            const stroke = drawing.current
            const spot = point(event)
            if (!stroke || !spot) return
            const last = stroke.points[stroke.points.length - 1]
            if (Math.hypot(spot.x - last.x, spot.y - last.y) < 0.012) return
            if (budget < Number.POSITIVE_INFINITY && usedLength() + Math.hypot(spot.x - last.x, spot.y - last.y) > budget) return
            stroke.points.push(spot)
            redraw()
          }}
          onPointerUp={() => {
            const stroke = drawing.current
            drawing.current = null
            if (stroke && stroke.points.length > 1) local.current.push(stroke)
            redraw()
          }}
        />
        {poof && (
          <div className="poof" data-testid="pad-poof" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        )}
      </div>
    )
  },
)
