import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Creature } from '../shared/types'
import { toCanvas } from 'qrcode'
import { presetName } from '../shared/presets'
import type { Mode, WorldId } from '../shared/types'
import { sfx } from '../audio/sfx'
import { buddyPhrase, kidVoice, phrases } from '../audio/voice'
import { appHref } from '../shared/paths'
import { resolveRoom, useRoom } from '../sync/useRoom'
import { WorldStage } from '../wall/WorldStage'
import { AdventureStage } from '../wall/AdventureStage'
import { MarbleStage } from '../wall/MarbleStage'
import { Pic } from '../draw/pics'
import { StarPick } from '../draw/StarPick'
import { LevelPick } from '../draw/LevelPick'
import { MunchPic } from './Draw'
import { Muncher } from '../wall/Muncher'
import { levelAt } from '../shared/levels'
import { readStars, writeStars } from '../shared/stars'

const MODES: Mode[] = ['worlds', 'adventure', 'marble']
const WORLDS: WorldId[] = ['ocean', 'space', 'jungle', 'meadow', 'castle']

export function Wall() {
  const room = useMemo(() => resolveRoom('wall'), [])
  const dropRef = useRef<(burst: boolean) => void>(() => {})
  const [munchRun, setMunchRun] = useState(0)
  const onMunch = useCallback(() => setMunchRun((n) => n + 1), [])
  const { state, send, link, peers } = useRoom(room, 'wall', (burst) => dropRef.current(burst), onMunch)
  const stateRef = useRef(state)
  useEffect(() => {
    if (state.mode !== 'worlds') setMunchRun(0)
  }, [state.mode])
  stateRef.current = state
  const [showQr, setShowQr] = useState(true)
  const [showHelp, setShowHelp] = useState(false)
  const [muted, setMuted] = useState(false)
  const [started, setStarted] = useState(false)
  const startedRef = useRef(false)
  const remembered = useRef(false)
  const [joinUrl, setJoinUrl] = useState(`${window.location.origin}${appHref('draw')}?room=${room}`)
  const seenCreatures = useRef<number | null>(null)
  const tabletCount = useRef(0)
  const [padsLeft, setPadsLeft] = useState(false)
  const [giggle, setGiggle] = useState<{ x: number; y: number; key: number } | null>(null)
  const giggleTimer = useRef(0)
  const taps = useRef(0)
  const onCritterTap = (hit: { id: string; x: number; y: number } | null) => {
    if (!hit) return
    taps.current += 1
    if (hit.id.startsWith('buddy:')) {
      // World buddy: says its own name, happy animation already started in the scene.
      sfx.giggle()
      sfx.sparkle()
      kidVoice.say(buddyPhrase(hit.id.slice(6)))
    } else {
      sfx.giggle()
      kidVoice.say(phrases.giggleTap())
    }
    setGiggle({ x: hit.x, y: hit.y, key: taps.current })
    window.clearTimeout(giggleTimer.current)
    giggleTimer.current = window.setTimeout(() => setGiggle(null), 1400)
  }

  useEffect(() => {
    document.title = `Projector Wall · ${room}`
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

  useEffect(() => {
    const host = window.location.hostname
    const local = host === 'localhost' || host === '127.0.0.1' || host.endsWith('.local') || /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[0-1])\.)/.test(host)
    if (!local) return
    let cancelled = false
    fetch('/api/host')
      .then((response) => response.json())
      .then((data: { url?: string }) => {
        if (!cancelled && data.url) setJoinUrl(`${data.url}${appHref('draw')}?room=${room}`)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [room])

  useEffect(() => {
    if (tabletCount.current > 0 && peers.tablets === 0) setPadsLeft(true)
    if (peers.tablets > 0) setPadsLeft(false)
    tabletCount.current = peers.tablets
  }, [peers.tablets])

  useEffect(() => {
    if (seenCreatures.current === null) {
      seenCreatures.current = state.creatures.length
      return
    }
    if (state.creatures.length > seenCreatures.current) {
      const newest = state.creatures[state.creatures.length - 1]
      if (newest) sfx.spawn(newest.kind)
    }
    seenCreatures.current = state.creatures.length
  }, [state.creatures])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return
      if (!startedRef.current) {
        if (event.key === 'Enter' || event.key === ' ' || event.key === 'NumpadEnter') {
          startedRef.current = true
          sfx.unlock()
          kidVoice.unlock()
          sfx.chime()
          setStarted(true)
          event.preventDefault()
        }
        return
      }
      sfx.unlock()
      const current = stateRef.current
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        const index = MODES.indexOf(current.mode)
        const step = event.key === 'ArrowRight' ? 1 : -1
        const mode = MODES[(index + step + MODES.length) % MODES.length]
        send({ type: 'set-mode', mode })
        event.preventDefault()
      } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        if (current.mode === 'adventure') {
          const next = (event.key === 'ArrowUp' ? Math.min(3, current.adventureStars + 1) : Math.max(1, current.adventureStars - 1)) as 1 | 2 | 3
          if (next !== current.adventureStars) {
            writeStars(next)
            send({ type: 'set-stars', stars: next })
          }
        } else {
          const index = WORLDS.indexOf(current.world)
          const step = event.key === 'ArrowDown' ? 1 : -1
          send({ type: 'set-world', world: WORLDS[(index + step + WORLDS.length) % WORLDS.length] })
        }
        event.preventDefault()
      } else if (event.key === 'Enter') {
        if (current.mode === 'adventure' && current.adventurePhase === 'celebrate') send({ type: 'adventure-next' })
        else if (current.mode === 'adventure') {
          const next = (current.adventureStars === 3 ? 1 : current.adventureStars + 1) as 1 | 2 | 3
          writeStars(next)
          send({ type: 'set-stars', stars: next })
        }
        else if (current.mode === 'marble') send({ type: 'marble-drop', burst: event.shiftKey })
        else send({ type: 'set-world', world: WORLDS[(WORLDS.indexOf(current.world) + 1) % WORLDS.length] })
        event.preventDefault()
      } else if (event.key === 'e' || event.key === 'E') {
        if (current.mode === 'worlds') send({ type: 'munch-start' })
      } else if (event.key === 'q' || event.key === 'Q') {
        setShowQr((value) => !value)
      } else if (event.key === 'm' || event.key === 'M') {
        setMuted((value) => {
          sfx.setMuted(!value)
          if (!value) kidVoice.stop()
          return !value
        })
      } else if (event.key === 'c' || event.key === 'C') {
        if (current.mode === 'marble') send({ type: 'marble-clear' })
        else if (current.mode === 'worlds') send({ type: 'clear-creatures' })
      } else if (event.key === 'f' || event.key === 'F') {
        if (document.fullscreenElement) void document.exitFullscreen()
        else void document.documentElement.requestFullscreen()
      } else if (event.key === 'h' || event.key === 'H' || event.key === '?') {
        setShowHelp((value) => !value)
      }
    }
    const unlock = () => sfx.unlock()
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', unlock)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', unlock)
    }
  }, [send])

  const chip =
    state.mode === 'worlds'
      ? state.world === 'ocean'
        ? 'Ocean Aquarium'
        : state.world === 'space'
          ? 'Outer Space'
          : state.world === 'meadow'
            ? 'Critter Meadow'
            : state.world === 'castle'
              ? 'Fairy Castle'
              : 'Dinosaur Jungle'
      : state.mode === 'adventure'
        ? 'Draw-to-Solve'
        : presetName(state.preset)

  const playStarted =
    state.creatures.length > 0 ||
    state.adventurePhase === 'celebrate' ||
    state.lastSolution !== null ||
    state.pieces.length > 0 ||
    state.mode === 'adventure' ||
    state.mode === 'marble'
  const qrCompact = !padsLeft && (peers.tablets > 0 || playStarted)

  return (
    <div
      className="wall-root"
      data-testid="wall-root"
      data-mode={state.mode}
      data-world={state.world}
      data-creatures={state.creatures.length}
      data-phase={state.adventurePhase}
      data-fails={state.adventureFails}
      data-strokes={state.adventureStrokes.length}
      data-stars={state.adventureStars}
      data-adventure={state.adventureIndex}
      data-scene={state.mode === 'adventure' ? levelAt(state.adventureIndex, state.adventureStars).id : ''}
      data-munch={munchRun}
      data-started={started ? 'yes' : 'no'}
      data-preset={state.preset}
      data-pieces={state.pieces.length}
      data-link={link}
      data-tablets={peers.tablets}
      data-taps={taps.current}
      data-qr={showQr ? (qrCompact ? 'compact' : 'full') : 'hidden'}
    >
      {!started && (
        <button
          className="tap-start"
          type="button"
          data-testid="tap-start"
          autoFocus
          onClick={() => {
            startedRef.current = true
            sfx.unlock()
            kidVoice.unlock()
            sfx.chime()
            setStarted(true)
          }}
        >
          <Pic name="star" />
        </button>
      )}
      {state.mode === 'worlds' && <WorldStage world={state.world} creatures={state.creatures} onTap={onCritterTap} />}
      {state.mode === 'adventure' && (
        <AdventureStage
          index={state.adventureIndex}
          strokes={state.adventureStrokes}
          fails={state.adventureFails}
          stars={state.adventureStars}
          phase={state.adventurePhase}
          onResult={(result) => send({ type: 'adventure-result', result })}
          onNext={() => send({ type: 'adventure-next' })}
        />
      )}
      {state.mode === 'adventure' && (
        <LevelPick
          index={state.adventureIndex}
          stars={state.adventureStars}
          onPick={(index) => send({ type: 'adventure-goto', index })}
          where="wall"
        />
      )}
      {munchRun > 0 && state.mode === 'worlds' && (
        <Muncher
          key={munchRun}
          runKey={munchRun}
          api={{
            spots: () => {
              const host = document.querySelector<HTMLElement & { __pfWorld?: { creatureSpots: () => Array<{ id: string; x: number; y: number }> } }>('[data-testid=world-stage]')
              return host?.__pfWorld?.creatureSpots() ?? []
            },
            ids: () => stateRef.current.creatures.map((creature) => creature.id),
            eat: (id) => send({ type: 'creature-remove', id }),
          }}
          onDone={() => setMunchRun(0)}
        />
      )}
      <ArrivalFlash creatures={state.creatures} />
      {giggle && (
        <div key={giggle.key} className="giggle-burst" data-testid="giggle-burst" style={{ left: giggle.x, top: giggle.y }} aria-hidden="true">
          {['💛', '💗', '⭐', '💛', '✨', '💗'].map((icon, index) => (
            <i key={index} style={{ ['--a' as string]: `${index * 60}deg` }}>{icon}</i>
          ))}
        </div>
      )}
      {state.mode === 'marble' && <MarbleStage pieces={state.pieces} starLayout={state.starLayout} dropRef={dropRef} />}
      <div className="wall-safe">
        <div className="mode-chip" data-testid="mode-chip">
          {chip}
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
        <div className="wall-controls">
          {state.mode === 'worlds' && (
            <button className="icon-btn munch-wall" type="button" aria-label="Munch up the drawings" data-testid="munch-wall" onClick={() => send({ type: 'munch-start' })}>
              <MunchPic />
            </button>
          )}
          <button
            className="icon-btn"
            type="button"
            aria-label={muted ? 'Unmute' : 'Mute'}
            data-testid="mute"
            onClick={() => {
              sfx.unlock()
              setMuted((value) => {
                sfx.setMuted(!value)
                if (!value) kidVoice.stop()
                return !value
              })
            }}
          >
            {muted ? '🔇' : '🔊'}
          </button>
          <button className="icon-btn" type="button" aria-label="Toggle room code" data-testid="qr-toggle" onClick={() => setShowQr((value) => !value)}>
            QR
          </button>
        </div>
        {showQr && <QrCard room={room} joinUrl={joinUrl} compact={qrCompact} />}
        {showHelp && (
          <div className="help-card">
            <p>Remote: ← → change mode · ↑ ↓ change world</p>
            <p>Adventures: ↑ ↓ or Enter changes the stars · Enter after a win goes on</p>
            <p>Q hides this card · M mute · C clear · E muncher · F fullscreen</p>
          </div>
        )}
      </div>
    </div>
  )
}

function ArrivalFlash({ creatures }: { creatures: Creature[] }) {
  const newest = creatures[creatures.length - 1]
  const [shown, setShown] = useState<Creature | null>(null)
  const seen = useRef<string | null>(null)
  useEffect(() => {
    if (!newest || newest.id === seen.current) return
    seen.current = newest.id
    setShown(newest)
    sfx.sparkle()
    sfx.hello()
    kidVoice.say(phrases.hello(), { delayMs: 250 })
    const timer = window.setTimeout(() => setShown(null), 2000)
    return () => window.clearTimeout(timer)
  }, [newest])
  if (!shown) return null
  const sparks = [
    ['-46vh', '-6vh', '#ffe566'],
    ['40vh', '-18vh', '#fff'],
    ['-28vh', '24vh', '#ff5d73'],
    ['34vh', '20vh', '#7ae582'],
    ['-8vh', '-36vh', '#fff'],
    ['10vh', '38vh', '#3ec6ff'],
    ['52vh', '4vh', '#ffd166'],
    ['-52vh', '8vh', '#ff8fab'],
    ['18vh', '-28vh', '#fff'],
    ['-18vh', '32vh', '#ffe566'],
    ['6vh', '-8vh', '#fff'],
    ['-36vh', '-24vh', '#b388ff'],
  ]
  return (
    <div className="arrival" data-testid="arrival" style={{ ['--glow' as string]: shown.color || '#ffd166' }}>
      <img className="arrival-art" src={shown.image} alt="" />
      <span className="arrival-ring" />
      {sparks.map(([dx, dy, color], index) => (
        <i key={index} className="spark" style={{ ['--dx' as string]: dx, ['--dy' as string]: dy, background: color }} />
      ))}
    </div>
  )
}

function QrCard({ room, joinUrl, compact }: { room: string; joinUrl: string; compact: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    void toCanvas(canvas, joinUrl, {
      width: 168,
      margin: 1,
      color: { dark: '#24160f', light: '#fff8ef' },
    })
  }, [joinUrl])
  return (
    <aside className={compact ? 'qr-card compact' : 'qr-card'} data-testid="qr-card" data-compact={compact ? 'yes' : 'no'}>
      <p className="qr-label">Scan to draw</p>
      <canvas ref={canvasRef} width={168} height={168} />
      <strong aria-label="Room code">{room.split('').join(' ')}</strong>
    </aside>
  )
}
