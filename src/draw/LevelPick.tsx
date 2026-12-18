import { BRIDGE_COUNT, bridgeIndex, levelAt } from '../shared/levels'
import type { Stars } from '../shared/stars'

/** Picture buttons for the bridge levels: a tiny picture of each level, numbered with dots. No reading needed. */
export function LevelPick({
  index,
  stars,
  onPick,
  where,
}: {
  index: number
  stars: Stars
  onPick: (index: number) => void
  where: 'pad' | 'wall'
}) {
  const current = levelAt(index, stars)
  return (
    <div className={`level-pick level-pick-${where}`} role="group" aria-label="Bridge levels" data-testid="level-pick">
      {Array.from({ length: BRIDGE_COUNT }, (_, i) => {
        const n = i + 1
        const at = bridgeIndex(n, stars)
        const level = levelAt(at, stars)
        const on = current.bridge === n
        return (
          <button
            key={n}
            type="button"
            className={on ? 'on' : ''}
            data-testid={`level-${n}`}
            aria-label={`Bridge level ${n}`}
            aria-pressed={on}
            onClick={() => onPick(at)}
          >
            <svg viewBox="0 0 64 44" aria-hidden="true" className="level-thumb">
              <rect x="0" y="0" width="64" height="44" rx="6" fill="#bfe8ff" />
              {level.terrain.map((box, k) => (
                <g key={k}>
                  <rect x={box.x * 64} y={box.y * 44} width={box.w * 64} height={box.h * 44} fill="#7dce73" />
                  <rect x={box.x * 64} y={box.y * 44} width={box.w * 64} height={Math.max(2, box.h * 44 * 0.3)} fill="#c48b63" />
                </g>
              ))}
              {level.collect?.map((gem, k) => (
                <circle key={k} cx={gem.x * 64} cy={gem.y * 44} r="4" fill="#ffe566" stroke="#24160f" strokeWidth="1.5" />
              ))}
              {level.movers?.map((mover, k) => (
                <circle key={k} cx={mover.x * 64} cy={(mover.kind === 'pendulum' ? mover.y + (mover.length ?? 0.2) : mover.y) * 44} r="4.5" fill={mover.kind === 'boulder' ? '#8d6a4a' : '#5d6b7a'} stroke="#24160f" strokeWidth="1.5" />
              ))}
              <circle cx={level.start.x * 64} cy={level.start.y * 44} r="4.5" fill="#ff8fab" stroke="#24160f" strokeWidth="1.2" />
              <path
                d={starPath(level.goalAt.x * 64, level.goalAt.y * 44, 5)}
                fill="#ffe566"
                stroke="#24160f"
                strokeWidth="1.2"
              />
            </svg>
            <span className="level-dots" aria-hidden="true">
              {Array.from({ length: n }, (_, k) => (
                <i key={k} />
              ))}
            </span>
          </button>
        )
      })}
      <button
        type="button"
        className={!current.bridge ? 'on level-more' : 'level-more'}
        data-testid="level-more"
        aria-label="More adventures"
        aria-pressed={!current.bridge}
        onClick={() => onPick(BRIDGE_COUNT)}
      >
        <svg viewBox="0 0 64 44" aria-hidden="true" className="level-thumb">
          <rect x="0" y="0" width="64" height="44" rx="6" fill="#bfe8ff" />
          <rect x="3" y="20" width="22" height="12" rx="2" fill="#7dce73" />
          <rect x="40" y="31" width="21" height="11" rx="2" fill="#7dce73" />
          <circle cx="50" cy="25" r="5" fill="#ffd6a5" stroke="#24160f" strokeWidth="1.2" />
          <circle cx="12" cy="14" r="4.5" fill="#ff8fab" stroke="#24160f" strokeWidth="1.2" />
        </svg>
        <span className="level-dots level-more-mark" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </button>
    </div>
  )
}

function starPath(cx: number, cy: number, r: number) {
  let d = ''
  for (let i = 0; i < 10; i += 1) {
    const radius = i % 2 === 0 ? r : r * 0.45
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    d += `${i === 0 ? 'M' : 'L'}${(cx + Math.cos(a) * radius).toFixed(1)} ${(cy + Math.sin(a) * radius).toFixed(1)}`
  }
  return d + 'Z'
}
