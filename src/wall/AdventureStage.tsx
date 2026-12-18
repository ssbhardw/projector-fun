import { useEffect, useRef, useState } from 'react'
import type { Stroke } from '../shared/types'
import { levelAt } from '../shared/levels'
import type { Stars } from '../shared/stars'
import { paintLevel } from '../puzzle/paintLevel'
import { sfx } from '../audio/sfx'
import { kidVoice, phrases } from '../audio/voice'
import { startPuzzle } from './puzzleRun'

/** How long the win star stays before the next level starts by itself. */
export const AUTO_NEXT_MS = 7000

export function AdventureStage({
  index,
  strokes,
  fails,
  stars,
  phase,
  onResult,
  onNext,
}: {
  index: number
  strokes: Stroke[]
  fails: number
  stars: Stars
  phase: 'prompt' | 'celebrate'
  onResult: (result: 'fail' | 'success') => void
  onNext: () => void
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const failsRef = useRef(fails)
  failsRef.current = fails
  const onResultRef = useRef(onResult)
  onResultRef.current = onResult
  const level = levelAt(index, stars)
  const strokeKey = strokes.map((stroke) => stroke.id).join(',')
  const [poof, setPoof] = useState(false)
  const prevFails = useRef(fails)
  useEffect(() => {
    if (fails > prevFails.current) {
      setPoof(true)
      // A miss is a try worth cheering: gentle hop + giggle, never a fail sound.
      sfx.hop()
      sfx.giggle()
      kidVoice.say(phrases.close(), { delayMs: 350 })
      const timer = window.setTimeout(() => setPoof(false), 1700)
      prevFails.current = fails
      return () => window.clearTimeout(timer)
    }
    prevFails.current = fails
  }, [fails])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    if (phase === 'celebrate' || strokes.length === 0) {
      let raf = 0
      let alive = true
      const paint = (time: number) => {
        if (!alive) return
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
        const width = Math.max(1, Math.floor((canvas.clientWidth || 1600) * dpr))
        const height = Math.max(1, Math.floor((canvas.clientHeight || 900) * dpr))
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (ctx) {
          const waiting = phase !== 'celebrate'
          paintLevel(
            ctx,
            width,
            height,
            level,
            strokes,
            waiting
              ? { x: level.start.x, y: level.start.y, face: 'happy', angle: 0 }
              : { x: level.goalAt.x, y: level.goalAt.y, face: 'wow', angle: 0 },
            fails,
            [],
            time,
          )
        }
        canvas.dataset.outcome = phase === 'celebrate' ? 'win' : 'wait'
        canvas.dataset.scene = level.id
        if (level.movers?.length) raf = requestAnimationFrame(paint)
      }
      paint(performance.now())
      return () => {
        alive = false
        cancelAnimationFrame(raf)
      }
    }
    let reported = false
    const game = startPuzzle(canvas, level, strokes, {
      fails: () => failsRef.current,
      onFail: () => {
        if (reported) return
        reported = true
        onResultRef.current('fail')
      },
      onSuccess: () => {
        reported = true
        onResultRef.current('success')
      },
    })
    return () => game.stop()
    // strokes are read when the attempt starts; fails update through a ref
  }, [level, phase, strokeKey])

  useEffect(() => {
    if (phase !== 'celebrate') return
    kidVoice.say(phrases.win(), { delayMs: 500 })
  }, [phase, index])

  // The big win star never stays stuck: after a happy pause it moves on by itself.
  // (adventure-next only counts while celebrating, so this can't skip a level.)
  const nextRef = useRef(onNext)
  nextRef.current = onNext
  useEffect(() => {
    if (phase !== 'celebrate') return
    const timer = window.setTimeout(() => nextRef.current(), AUTO_NEXT_MS)
    return () => window.clearTimeout(timer)
  }, [phase, index])

  return (
    <div className="adventure puzzle-stage" data-testid="adventure-stage" data-scene={level.id}>
      <canvas ref={canvasRef} className="puzzle-canvas" data-testid="puzzle-canvas" />
      {poof && (
        <>
          <div className="poof" data-testid="poof" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className="cheer" data-testid="cheer" aria-hidden="true">
            <span className="cheer-face">
              <svg viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="27" fill="#ffd166" stroke="#24160f" strokeWidth="4" />
                <circle cx="23" cy="27" r="3.5" fill="#24160f" />
                <circle cx="41" cy="27" r="3.5" fill="#24160f" />
                <path d="M20 39c6 8 18 8 24 0" fill="none" stroke="#24160f" strokeWidth="4" strokeLinecap="round" />
                <circle cx="17" cy="36" r="4" fill="#ff9aa8" opacity="0.8" />
                <circle cx="47" cy="36" r="4" fill="#ff9aa8" opacity="0.8" />
              </svg>
            </span>
            {['⭐', '💛', '⭐', '💗', '⭐'].map((icon, i) => (
              <i key={i} className="cheer-star" style={{ ['--i' as string]: String(i) }}>{icon}</i>
            ))}
          </div>
        </>
      )}
      {phase === 'celebrate' && (
        <>
          <div className="confetti" aria-hidden="true">
            {Array.from({ length: 16 }, (_, index) => (
              <i
                key={index}
                style={{
                  left: `${(index * 17) % 100}%`,
                  background: ['#ff5d73', '#ffd166', '#7ae582', '#3ec6ff', '#b388ff', '#ff8fab'][index % 6],
                  animationDelay: `${-index * 0.14}s`,
                  width: index % 2 ? 18 : 12,
                  height: 28,
                }}
              />
            ))}
          </div>
          <button className="yay yay-button" type="button" data-testid="yay" aria-label="Next adventure" onClick={onNext}>
            <span className="yay-star" aria-hidden="true">★</span>
          </button>
          <button className="chunky next-wall pic-next" type="button" onClick={onNext} data-testid="next-adventure" aria-label="Next adventure">
            <svg viewBox="0 0 64 64" aria-hidden="true">
              <path d="M12 32h32M32 16l16 16-16 16" fill="none" stroke="#24160f" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </>
      )}
    </div>
  )
}
