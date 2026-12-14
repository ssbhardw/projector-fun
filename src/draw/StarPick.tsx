import { Pic } from './pics'
import type { Stars } from '../shared/stars'

export function StarPick({ value, onChange }: { value: Stars; onChange: (stars: Stars) => void }) {
  return (
    <div className="star-pick" role="group" aria-label="Difficulty">
      {([1, 2, 3] as Stars[]).map((stars) => (
        <button
          key={stars}
          type="button"
          className={value === stars ? 'on' : ''}
          data-testid={`stars-${stars}`}
          aria-label={`${stars} star`}
          aria-pressed={value === stars}
          onClick={() => onChange(stars)}
        >
          {Array.from({ length: stars }, (_, index) => (
            <Pic key={index} name="star" />
          ))}
        </button>
      ))}
    </div>
  )
}
