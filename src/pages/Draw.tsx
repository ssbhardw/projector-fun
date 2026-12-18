import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { PRESETS, starsForLayout } from '../shared/presets'
import {
  resolveKind,
  templatesFor,
  type Mode,
  type PieceKind,
  type Stroke,
  type TemplateId,
  type WorldId,
} from '../shared/types'
import { appHref } from '../shared/paths'
import { resolveRoom, useRoom } from '../sync/useRoom'
import { DRAW_SIZE, drawStamp, exportDrawing, paintTemplate, type Stamp } from '../draw/drawKit'
import { Pic } from '../draw/pics'
import { AdventurePad, type AdventurePadHandle } from '../draw/AdventurePad'
import { StarPick } from '../draw/StarPick'
import { LevelPick } from '../draw/LevelPick'
import { readStars, writeStars, type Stars } from '../shared/stars'

const COLORS = ['#ff3b30', '#ff9500', '#ffcc00', '#34c759', '#00c7be', '#007aff', '#5856d6', '#ff2d55', '#a2845e', '#1c1c1e']
const BRUSHES = [
  { id: 's', size: 28, label: 'S' },
  { id: 'm', size: 56, label: 'M' },
  { id: 'l', size: 96, label: 'L' },
  { id: 'xl', size: 150, label: 'XL' },
]
const MODES: { id: Mode; label: string }[] = [
  { id: 'worlds', label: 'Worlds' },
  { id: 'adventure', label: 'Adventures' },
  { id: 'marble', label: 'Marbles' },
]
const WORLDS: { id: WorldId; label: string }[] = [
  { id: 'ocean', label: 'Ocean' },
  { id: 'space', label: 'Space' },
  { id: 'jungle', label: 'Jungle' },
  { id: 'meadow', label: 'Critter Meadow' },
  { id: 'castle', label: 'Fairy Castle' },
]

export function Draw() {
  const initial = useMemo(() => resolveRoom('tablet'), [])
  useEffect(() => {
    // Phones: stop pinch-zoom and double-tap zoom on the drawing page (iOS Safari ignores user-scalable=no).
    const block = (event: Event) => event.preventDefault()
    document.addEventListener('gesturestart', block)
    document.addEventListener('gesturechange', block)
    const meta = document.querySelector<HTMLMetaElement>('meta[name="viewport"]')
    const previous = meta?.content
    if (meta) meta.content = 'width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover'
    return () => {
      document.removeEventListener('gesturestart', block)
      document.removeEventListener('gesturechange', block)
      if (meta && previous) meta.content = previous
    }
  }, [])
  const [room, setRoom] = useState(initial)
  if (!room) return <JoinRoom onJoin={setRoom} />
  return <DrawSession room={room} />
}

function JoinRoom({ onJoin }: { onJoin: (room: string) => void }) {
  const [code, setCode] = useState('')
  const ready = code.length === 4
  return (
    <main className="join-screen">
      <p className="eyebrow">Tablet</p>
      <h1>Join the wall</h1>
      <p>Type the 4-letter room code from the projector.</p>
      <input
        className="room-input"
        value={code}
        maxLength={4}
        autoCapitalize="characters"
        autoCorrect="off"
        spellCheck={false}
        aria-label="Room code"
        placeholder="ABCD"
        onChange={(event) => setCode(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4))}
      />
      <button
        className="chunky send-big"
        type="button"
        disabled={!ready}
        onClick={() => {
          const url = new URL(window.location.href)
          url.searchParams.set('room', code)
          window.history.replaceState(null, '', `${url.pathname}?${url.searchParams.toString()}`)
          onJoin(code)
        }}
      >
        Let’s draw
      </button>
      <a className="text-link" href={appHref('demo')}>
        Try the split-screen demo
      </a>
    </main>
  )
}

function DrawSession({ room }: { room: string }) {
  const { state, send, link, peers } = useRoom(room, 'tablet')
  const stateRef = useRef(state)
  stateRef.current = state
  const remembered = useRef(false)
  useEffect(() => {
    document.title = `Tablet ${room} · Projector Fun`
  }, [room])
  useEffect(() => {
    if (link === 'connecting' || remembered.current) return
    const timer = window.setTimeout(() => {
      remembered.current = true
      const saved = readStars()
      const current = stateRef.current
      if (saved === current.adventureStars) return
      if (current.adventureStrokes.length > 0 || current.adventurePhase !== 'prompt') return
      send({ type: 'set-stars', stars: saved })
    }, 700)
    return () => window.clearTimeout(timer)
  }, [link, send])

  return (
      <div
        className="draw-app"
        data-testid="draw-app"
        data-mode={state.mode}
        data-link={link}
        data-walls={peers.walls}
        data-stars={state.adventureStars}
        data-adventure={state.adventureIndex}
        data-phase={state.adventurePhase}
        data-creatures={state.creatures.length}
      >
      <header className="draw-header">
        <div className="room-pill" data-testid="link-status">
          <strong>{room}</strong>
          <span>{peers.walls > 0 ? 'Wall connected' : link === 'live' ? 'Live room' : 'Same-screen link'}</span>
        </div>
        <div className="segmented" role="tablist" aria-label="Play mode">
          {MODES.map((mode) => (
            <button
              key={mode.id}
              className={state.mode === mode.id ? 'segment on' : 'segment'}
              type="button"
              data-testid={`mode-${mode.id}`}
              aria-label={mode.label}
              onClick={() => send({ type: 'set-mode', mode: mode.id })}
            >
              <Pic name={mode.id} />
            </button>
          ))}
        </div>
        {state.mode === 'adventure' && (
          <StarPick
            value={state.adventureStars}
            onChange={(stars) => {
              writeStars(stars)
              send({ type: 'set-stars', stars })
            }}
          />
        )}
        {state.mode === 'worlds' && (
          <div className="segmented worlds" role="tablist" aria-label="World">
            {WORLDS.map((world) => (
              <button
                key={world.id}
                className={state.world === world.id ? 'segment on' : 'segment'}
                type="button"
                data-testid={`world-${world.id}`}
                aria-label={world.label}
                onClick={() => send({ type: 'set-world', world: world.id })}
              >
                <Pic name={world.id} />
              </button>
            ))}
          </div>
        )}
      </header>
      {state.mode === 'marble' ? (
        <MarblePad
          pieces={state.pieces}
          preset={state.preset}
          starLayout={state.starLayout}
          onPreset={(preset) => send({ type: 'marble-preset', preset })}
          onAdd={(kind, x, y) =>
            send({
              type: 'marble-add',
              piece: { id: `p_${Math.random().toString(36).slice(2, 8)}`, kind, x, y },
            })
          }
          onRemove={(id) => send({ type: 'marble-remove', id })}
          onDrop={(burst) => {
            navigator.vibrate?.(20)
            send({ type: 'marble-drop', burst })
          }}
        />
      ) : (
        <SketchPad
          world={state.world}
          mode={state.mode}
          adventureIndex={state.adventureIndex}
          adventureStrokes={state.adventureStrokes}
          adventureFails={state.adventureFails}
          adventureStars={state.adventureStars}
          onGoto={(index) => send({ type: 'adventure-goto', index })}
          onMunch={() => send({ type: 'munch-start' })}
          celebrating={state.mode === 'adventure' && state.adventurePhase === 'celebrate'}
          onSend={(image, template) => {
            navigator.vibrate?.(18)
            send({
              type: 'drawing',
              creature: {
                id: `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
                template,
                kind: resolveKind(template, state.world),
                image,
                createdAt: Date.now(),
                color: padGlow(),
              },
            })
          }}
          onAdventure={(stroke) => send({ type: 'adventure-stroke', stroke })}
          onClear={() => {
            if (state.mode === 'adventure') send({ type: 'adventure-clear' })
            else send({ type: 'clear-creatures' })
          }}
          onNext={() => send({ type: 'adventure-next' })}
        />
      )}
    </div>
  )
}

function padGlow() {
  const id = sessionStorage.getItem('pf-client') || 'pad'
  const colors = ['#ff5d73', '#3ec6ff', '#ffd166', '#7ae582', '#b388ff', '#ff8fab']
  let n = 0
  for (const char of id) n += char.charCodeAt(0)
  return colors[n % colors.length]
}

function SketchPad({
  world,
  mode,
  adventureIndex,
  adventureStrokes,
  adventureFails,
  adventureStars,
  celebrating,
  onGoto,
  onMunch,
  onSend,
  onAdventure,
  onClear,
  onNext,
}: {
  world: WorldId
  mode: Mode
  adventureIndex: number
  adventureStrokes: Stroke[]
  adventureFails: number
  adventureStars: Stars
  celebrating: boolean
  onGoto: (index: number) => void
  onMunch: () => void
  onSend: (image: string, template: TemplateId) => void
  onAdventure: (stroke: Stroke) => void
  onClear: () => void
  onNext: () => void
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const guideRef = useRef<HTMLCanvasElement>(null)
  const undoRef = useRef<ImageData[]>([])
  const drawing = useRef(false)
  const last = useRef({ x: 0, y: 0 })
  const hue = useRef(0)
  const order = templatesFor(world)
  const [template, setTemplate] = useState<TemplateId>(order[0])
  const [color, setColor] = useState<string>(COLORS[0])
  const [brush, setBrush] = useState(96)
  const [stamp, setStamp] = useState<Stamp | null>(null)
  const adventureRef = useRef<AdventurePadHandle>(null)
  useEffect(() => {
    setTemplate(templatesFor(world)[0])
  }, [world])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    const guide = guideRef.current?.getContext('2d')
    if (ctx && canvas) {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      undoRef.current = []
    }
    if (guide) paintTemplate(guide, template)
  }, [template])

  const pushUndo = () => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    undoRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height))
    if (undoRef.current.length > 8) undoRef.current.shift()
  }

  const point = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = event.currentTarget
    const rect = canvas.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return null
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    }
  }

  return (
    <>
      <div className="draw-main">
        <div className={mode === 'adventure' ? 'sketch-column adventure-column' : 'sketch-column'}>
          {mode === 'adventure' && <LevelPick index={adventureIndex} stars={adventureStars} onPick={onGoto} where="pad" />}
          {mode === 'worlds' && (
            <div className="template-row" role="listbox" aria-label="Drawing templates">
              {order.map((id, index) => (
                <button
                  key={id}
                  className={template === id ? 'template on' : 'template'}
                  type="button"
                  data-testid={`template-${id}`}
                  data-featured={index < 4 ? 'yes' : 'no'}
                  aria-label={id}
                  onClick={() => {
                    setStamp(null)
                    setTemplate(id)
                  }}
                >
                  <Pic name={id} />
                </button>
              ))}
            </div>
          )}
          {mode === 'adventure' ? (
            <AdventurePad
              ref={adventureRef}
              index={adventureIndex}
              strokes={adventureStrokes}
              fails={adventureFails}
              stars={adventureStars}
              color={color}
            />
          ) : (
          <div className="canvas-slot">
          <div className="canvas-frame">
            <canvas ref={guideRef} className="draw-guide" width={DRAW_SIZE} height={DRAW_SIZE} aria-hidden="true" />
            <canvas
              ref={canvasRef}
              className="draw-canvas"
              data-testid="draw-canvas"
              width={DRAW_SIZE}
              height={DRAW_SIZE}
              onContextMenu={(event) => event.preventDefault()}
              onPointerDown={(event) => {
                const spot = point(event)
                const canvas = canvasRef.current
                const ctx = canvas?.getContext('2d')
                if (!spot || !ctx || !canvas) return
                canvas.setPointerCapture(event.pointerId)
                pushUndo()
                if (stamp) {
                  const ink = color === 'rainbow' ? `hsl(${hue.current} 90% 52%)` : color
                  hue.current = (hue.current + 32) % 360
                  drawStamp(ctx, stamp, spot.x, spot.y, brush * 1.4, ink)
                  return
                }
                drawing.current = true
                last.current = spot
              }}
              onPointerMove={(event) => {
                if (!drawing.current || stamp) return
                const spot = point(event)
                const ctx = canvasRef.current?.getContext('2d')
                if (!spot || !ctx) return
                ctx.lineCap = 'round'
                ctx.lineJoin = 'round'
                ctx.lineWidth = brush
                if (color === 'rainbow') {
                  hue.current = (hue.current + 6) % 360
                  ctx.strokeStyle = `hsl(${hue.current} 90% 52%)`
                } else {
                  ctx.strokeStyle = color
                }
                ctx.beginPath()
                ctx.moveTo(last.current.x, last.current.y)
                ctx.lineTo(spot.x, spot.y)
                ctx.stroke()
                last.current = spot
              }}
              onPointerUp={() => {
                drawing.current = false
              }}
              onPointerCancel={() => {
                drawing.current = false
              }}
            />
          </div>
          </div>
          )}
        </div>
        <aside className="tool-dock">
          <div className="swatches" aria-label="Colors">
            {COLORS.map((swatch) => (
              <button
                key={swatch}
                type="button"
                className={color === swatch && !stamp ? 'swatch on' : 'swatch'}
                style={{ background: swatch }}
                aria-label={swatch}
                onClick={() => {
                  setStamp(null)
                  setColor(swatch)
                }}
              />
            ))}
            <button
              type="button"
              className={color === 'rainbow' ? 'swatch rainbow on' : 'swatch rainbow'}
              aria-label="Rainbow brush"
              data-testid="rainbow"
              onClick={() => {
                setStamp(null)
                setColor('rainbow')
              }}
            />
            <button
              type="button"
              className={color === '#ffffff' && !stamp ? 'swatch swatch-white on' : 'swatch swatch-white'}
              aria-label="White"
              data-ink="white"
              onClick={() => {
                setStamp(null)
                setColor('#ffffff')
              }}
            />
          </div>
          {mode === 'worlds' && <div className="brush-row" aria-label="Brush size">
            {BRUSHES.map((item) => (
              <button
                key={item.id}
                type="button"
                className={brush === item.size ? 'brush on' : 'brush'}
                onClick={() => setBrush(item.size)}
              >
                <i style={{ width: 12 + item.size / 10, height: 12 + item.size / 10 }} />
              </button>
            ))}
          </div>}
          {mode === 'worlds' && <div className="stamp-row">
            {(['eye', 'star', 'heart'] as Stamp[]).map((item) => (
              <button
                key={item}
                type="button"
                className={stamp === item ? 'chunky small on' : 'chunky small'}
                onClick={() => setStamp((current) => (current === item ? null : item))}
              >
                <Pic name={item} />
              </button>
            ))}
          </div>}
          <div className="undo-row">
            <button
              className="chunky small"
              type="button"
              aria-label="Undo"
              onClick={() => {
                const canvas = canvasRef.current
                const ctx = canvas?.getContext('2d')
                const snap = undoRef.current.pop()
                if (!ctx || !snap) return
                ctx.putImageData(snap, 0, 0)
              }}
            >
              <svg viewBox="0 0 64 64" className="pic" aria-hidden="true"><path d="M18 38c8-14 20-18 28-10" fill="none" stroke="#24160f" strokeWidth="6" strokeLinecap="round"/><path d="M40 22l8 8" fill="none" stroke="#24160f" strokeWidth="6" strokeLinecap="round"/></svg>
            </button>
            <button
              className="chunky small"
              type="button"
              aria-label="Clear drawing"
              data-testid="clear-drawing"
              onClick={() => {
                if (mode === 'adventure') {
                  adventureRef.current?.clearLocal()
                  return
                }
                const ctx = canvasRef.current?.getContext('2d')
                if (!ctx) return
                ctx.clearRect(0, 0, DRAW_SIZE, DRAW_SIZE)
              }}
            >
              <svg viewBox="0 0 64 64" className="pic" aria-hidden="true">
                <rect x="8" y="26" width="30" height="22" rx="6" fill="#ff8f8f" stroke="#24160f" strokeWidth="4" />
                <path d="M38 30l16-16 10 10-16 16z" fill="#fffdf8" stroke="#24160f" strokeWidth="4" />
                <path d="M14 34h16M14 42h12" stroke="#24160f" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </aside>
      </div>
      <div className="send-bar">
        {celebrating ? (
          <button className="chunky send-big" type="button" data-testid="next-adventure" onClick={onNext}>
            Next Adventure!
          </button>
        ) : (
          <button
            className="chunky send-big"
            type="button"
            data-testid="send-wall"
            onClick={() => {
              if (mode === 'adventure') {
                for (const stroke of adventureRef.current?.takeStrokes() ?? []) onAdventure(stroke)
              } else {
                const canvas = canvasRef.current
                if (!canvas) return
                onSend(exportDrawing(canvas, guideRef.current), template)
              }
            }}
          >
            <Pic name="send" />
          </button>
        )}
        {mode === 'worlds' && (
          <button className="chunky munch-btn" type="button" data-testid="munch" aria-label="Munch up the drawings" onClick={onMunch}>
            <MunchPic />
          </button>
        )}
        <HoldClear onClear={onClear} />
      </div>
    </>
  )
}

export function MunchPic() {
  return (
    <svg viewBox="0 0 64 64" className="pic" aria-hidden="true">
      <ellipse cx="22" cy="56" rx="8" ry="4.5" fill="#7b4bd6" stroke="#24160f" strokeWidth="3" />
      <ellipse cx="40" cy="56" rx="8" ry="4.5" fill="#7b4bd6" stroke="#24160f" strokeWidth="3" />
      <path d="M32 32 L56 19 A26 26 0 1 0 56 45 Z" fill="#9b6bff" stroke="#24160f" strokeWidth="4" strokeLinejoin="round" />
      <circle cx="30" cy="18" r="6.5" fill="#fffdf8" stroke="#24160f" strokeWidth="3" />
      <circle cx="32" cy="18.5" r="3" fill="#24160f" />
      <circle cx="20" cy="30" r="4" fill="#ff8fab" opacity="0.85" />
      <path d="M28 6 Q30 0 24 1" fill="none" stroke="#24160f" strokeWidth="3" strokeLinecap="round" />
      <circle cx="59" cy="12" r="3" fill="#ffd166" stroke="#24160f" strokeWidth="2" />
    </svg>
  )
}

function HoldClear({ onClear }: { onClear: () => void }) {
  const [amount, setAmount] = useState(0)
  const timer = useRef(0)
  const start = (event: PointerEvent<HTMLButtonElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    const began = performance.now()
    const step = (now: number) => {
      const next = Math.min(1, (now - began) / 1000)
      setAmount(next)
      if (next >= 1) {
        onClear()
        setAmount(0)
        return
      }
      timer.current = requestAnimationFrame(step)
    }
    timer.current = requestAnimationFrame(step)
  }
  const stop = () => {
    cancelAnimationFrame(timer.current)
    setAmount(0)
  }
  return (
    <button
      type="button"
      className="hold-clear"
      data-testid="clear-wall"
      aria-label="Clear the wall"
      onPointerDown={start}
      onPointerUp={stop}
      onPointerCancel={stop}
    >
      <span className="hold-fill" style={{ height: `${amount * 100}%` }} />
      <Pic name="broom" />
    </button>
  )
}

function MarblePad({
  pieces,
  preset,
  starLayout,
  onPreset,
  onAdd,
  onRemove,
  onDrop,
}: {
  pieces: { id: string; kind: PieceKind; x: number; y: number }[]
  preset: string
  starLayout: string
  onPreset: (preset: string) => void
  onAdd: (kind: PieceKind, x: number, y: number) => void
  onRemove: (id: string) => void
  onDrop: (burst: boolean) => void
}) {
  const [tool, setTool] = useState<PieceKind | 'erase'>('ramp-right')
  const stars = starsForLayout(starLayout)
  return (
    <div className="marble-pad">
      <div className="preset-row">
        {PRESETS.map((item) => (
          <button
            key={item.id}
            className={preset === item.id ? 'chunky small on' : 'chunky small'}
            type="button"
            data-testid={`preset-${item.id}`}
            onClick={() => onPreset(item.id)}
          >
            <strong>{item.name}</strong>
            <span>{item.hint}</span>
          </button>
        ))}
      </div>
      <div className="tool-switch">
        {(
          [
            ['ramp-right', 'Slide ↘'],
            ['ramp-left', 'Slide ↙'],
            ['bumper', 'Bumper'],
            ['spinner', 'Spinner'],
            ['erase', 'Remove'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            className={tool === id ? 'chunky small on' : 'chunky small'}
            type="button"
            data-testid={`tool-${id}`}
            onClick={() => setTool(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <div
        className="mini-board"
        data-testid="mini-board"
        onPointerDown={(event) => {
          const rect = event.currentTarget.getBoundingClientRect()
          const x = Math.min(0.92, Math.max(0.08, (event.clientX - rect.left) / rect.width))
          const y = Math.min(0.7, Math.max(0.1, (event.clientY - rect.top) / rect.height))
          if (tool === 'erase') {
            const hit = pieces.find((piece) => Math.hypot(piece.x - x, piece.y - y) < 0.08)
            if (hit) onRemove(hit.id)
            return
          }
          onAdd(tool, x, y)
        }}
      >
        <div className="mini-goal" />
        {stars.map((star, index) => (
          <i key={`${star.x}-${index}`} className="mini-star" style={{ left: `${star.x * 100}%`, top: `${star.y * 100}%` }} />
        ))}
        {pieces.map((piece) => (
          <i
            key={piece.id}
            className={`mini-piece ${piece.kind}`}
            style={{ left: `${piece.x * 100}%`, top: `${piece.y * 100}%` }}
          />
        ))}
      </div>
      <div className="send-bar">
        <button className="chunky send-big" type="button" data-testid="drop-one" aria-label="Drop marbles" onClick={() => onDrop(false)}>
          <Pic name="marble" />
        </button>
        <button className="chunky send-big burst" type="button" data-testid="drop-burst" aria-label="Rainbow burst" onClick={() => onDrop(true)}>
          <Pic name="marble" />
        </button>
      </div>
    </div>
  )
}
