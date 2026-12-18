export interface Box {
  x: number
  y: number
  w: number
  h: number
}

export interface Level {
  id: string
  actor: 'critter' | 'ball' | 'boulder'
  goal: 'star' | 'home' | 'friend' | 'flower' | 'basket' | 'cheese'
  start: { x: number; y: number }
  goalAt: { x: number; y: number }
  terrain: Box[]
  dangerY: number
  blockX?: number
  motor: number
  /** How close (0–1) counts as reaching the goal. Generous for little hands. */
  win: number
  hint: Box
  /** Bridge-game level number (1–6). Bridge levels sit first in each star set. */
  bridge?: number
  /** Missing means 1 star, the gentle set. */
  stars?: 1 | 2 | 3
  /** Stroke length budget in 0–1 page units. Missing or 0 means unlimited. */
  ink?: number
  /** Stars the critter has to pass through before the goal counts. */
  collect?: { x: number; y: number }[]
  movers?: Mover[]
  /** Must arrive slowly, not just pass the goal. */
  precision?: boolean
}

export interface Mover {
  kind: 'boulder' | 'pendulum'
  x: number
  y: number
  range: number
  speed: number
  length?: number
}

export function moverPosition(mover: Mover, timeMs: number): { x: number; y: number } {
  const t = timeMs / 1000
  if (mover.kind === 'boulder') return { x: mover.x + Math.sin(t * mover.speed) * mover.range, y: mover.y }
  const angle = Math.sin(t * mover.speed) * mover.range
  const len = mover.length ?? 0.2
  return { x: mover.x + Math.sin(angle) * len, y: mover.y + Math.cos(angle) * len }
}

export const LEVELS: Level[] = [
  {
    id: 'bridge',
    bridge: 1,
    actor: 'critter',
    goal: 'star',
    start: { x: 0.18, y: 0.42 },
    goalAt: { x: 0.78, y: 0.56 },
    terrain: [
      { x: 0.02, y: 0.6, w: 0.4, h: 0.14 },
      { x: 0.58, y: 0.6, w: 0.4, h: 0.14 },
    ],
    dangerY: 0.86,
    motor: 1.55,
    win: 0.16,
    hint: { x: 0.4, y: 0.57, w: 0.2, h: 0.06 },
  },
  {
    id: 'step',
    actor: 'critter',
    goal: 'friend',
    start: { x: 0.16, y: 0.32 },
    goalAt: { x: 0.76, y: 0.58 },
    terrain: [
      { x: 0.02, y: 0.48, w: 0.38, h: 0.12 },
      { x: 0.56, y: 0.66, w: 0.4, h: 0.12 },
    ],
    dangerY: 0.9,
    motor: 1.35,
    win: 0.18,
    hint: { x: 0.38, y: 0.5, w: 0.22, h: 0.08 },
  },
  {
    id: 'ramp',
    actor: 'ball',
    goal: 'basket',
    start: { x: 0.16, y: 0.16 },
    goalAt: { x: 0.72, y: 0.6 },
    terrain: [
      { x: 0.04, y: 0.34, w: 0.3, h: 0.1 },
      { x: 0.56, y: 0.68, w: 0.34, h: 0.1 },
    ],
    dangerY: 0.9,
    motor: 0.7,
    win: 0.18,
    hint: { x: 0.3, y: 0.36, w: 0.3, h: 0.1 },
  },
  {
    id: 'wide-gap',
    actor: 'critter',
    goal: 'home',
    start: { x: 0.14, y: 0.4 },
    goalAt: { x: 0.84, y: 0.54 },
    terrain: [
      { x: 0.02, y: 0.56, w: 0.26, h: 0.12 },
      { x: 0.72, y: 0.56, w: 0.26, h: 0.12 },
    ],
    dangerY: 0.84,
    motor: 1.4,
    win: 0.14,
    hint: { x: 0.26, y: 0.54, w: 0.48, h: 0.06 },
  },
  {
    id: 'slide',
    actor: 'critter',
    goal: 'friend',
    start: { x: 0.16, y: 0.18 },
    goalAt: { x: 0.78, y: 0.7 },
    terrain: [
      { x: 0.04, y: 0.28, w: 0.26, h: 0.08 },
      { x: 0.66, y: 0.76, w: 0.28, h: 0.1 },
    ],
    dangerY: 0.92,
    motor: 0.55,
    win: 0.16,
    hint: { x: 0.28, y: 0.32, w: 0.4, h: 0.1 },
  },
  {
    id: 'flower',
    actor: 'ball',
    goal: 'flower',
    start: { x: 0.16, y: 0.14 },
    goalAt: { x: 0.78, y: 0.68 },
    terrain: [
      { x: 0.04, y: 0.28, w: 0.26, h: 0.08 },
      { x: 0.62, y: 0.76, w: 0.3, h: 0.1 },
    ],
    dangerY: 0.92,
    motor: 0.45,
    win: 0.16,
    hint: { x: 0.28, y: 0.32, w: 0.36, h: 0.1 },
  },
  {
    id: 'wall',
    actor: 'boulder',
    goal: 'friend',
    start: { x: 0.14, y: 0.28 },
    goalAt: { x: 0.86, y: 0.62 },
    terrain: [
      { x: 0.02, y: 0.36, w: 0.28, h: 0.08 },
      { x: 0.28, y: 0.48, w: 0.22, h: 0.08 },
      { x: 0.48, y: 0.6, w: 0.22, h: 0.08 },
      { x: 0.68, y: 0.72, w: 0.3, h: 0.08 },
    ],
    dangerY: 0.92,
    blockX: 0.78,
    motor: 0.15,
    win: 0.12,
    hint: { x: 0.5, y: 0.42, w: 0.06, h: 0.22 },
  },
  {
    id: 'climb',
    actor: 'critter',
    goal: 'cheese',
    start: { x: 0.16, y: 0.62 },
    goalAt: { x: 0.8, y: 0.28 },
    terrain: [
      { x: 0.02, y: 0.76, w: 0.96, h: 0.12 },
      { x: 0.66, y: 0.36, w: 0.28, h: 0.08 },
    ],
    dangerY: 0.96,
    motor: 1.15,
    win: 0.14,
    hint: { x: 0.32, y: 0.42, w: 0.36, h: 0.1 },
  },
  {
    id: 'wide-bridge',
    bridge: 1,
    stars: 2,
    ink: 1.15,
    actor: 'critter',
    goal: 'star',
    start: { x: 0.12, y: 0.42 },
    goalAt: { x: 0.86, y: 0.55 },
    terrain: [
      { x: 0.02, y: 0.6, w: 0.24, h: 0.14 },
      { x: 0.74, y: 0.6, w: 0.24, h: 0.14 },
    ],
    dangerY: 0.86,
    motor: 1.45,
    win: 0.14,
    hint: { x: 0.26, y: 0.56, w: 0.48, h: 0.06 },
  },
  {
    id: 'tall-step',
    stars: 2,
    ink: 1.45,
    actor: 'critter',
    goal: 'friend',
    start: { x: 0.14, y: 0.16 },
    goalAt: { x: 0.78, y: 0.64 },
    terrain: [
      { x: 0.02, y: 0.32, w: 0.28, h: 0.1 },
      { x: 0.64, y: 0.72, w: 0.32, h: 0.12 },
    ],
    dangerY: 0.9,
    motor: 1.2,
    win: 0.16,
    hint: { x: 0.28, y: 0.34, w: 0.38, h: 0.12 },
  },
  {
    id: 'ramp-stop',
    stars: 2,
    ink: 2.3,
    actor: 'ball',
    goal: 'basket',
    start: { x: 0.12, y: 0.1 },
    goalAt: { x: 0.55, y: 0.62 },
    terrain: [
      { x: 0.04, y: 0.26, w: 0.22, h: 0.08 },
      { x: 0.48, y: 0.66, w: 0.14, h: 0.08 },
    ],
    dangerY: 0.86,
    motor: 0.45,
    win: 0.1,
    hint: { x: 0.26, y: 0.3, w: 0.24, h: 0.12 },
  },
  {
    id: 'star-path',
    stars: 2,
    ink: 1.25,
    actor: 'critter',
    goal: 'home',
    start: { x: 0.14, y: 0.42 },
    goalAt: { x: 0.84, y: 0.55 },
    collect: [{ x: 0.5, y: 0.56 }],
    terrain: [
      { x: 0.02, y: 0.62, w: 0.28, h: 0.12 },
      { x: 0.7, y: 0.62, w: 0.28, h: 0.12 },
    ],
    dangerY: 0.86,
    motor: 1.4,
    win: 0.14,
    hint: { x: 0.3, y: 0.54, w: 0.4, h: 0.06 },
  },
  {
    id: 'far-gap',
    bridge: 1,
    stars: 3,
    ink: 1.05,
    actor: 'critter',
    goal: 'star',
    start: { x: 0.1, y: 0.4 },
    goalAt: { x: 0.88, y: 0.54 },
    collect: [{ x: 0.5, y: 0.5 }],
    terrain: [
      { x: 0.02, y: 0.58, w: 0.18, h: 0.12 },
      { x: 0.8, y: 0.58, w: 0.18, h: 0.12 },
    ],
    dangerY: 0.84,
    motor: 1.35,
    win: 0.12,
    hint: { x: 0.2, y: 0.5, w: 0.6, h: 0.08 },
  },
  {
    id: 'two-draw',
    stars: 3,
    ink: 1.7,
    actor: 'ball',
    goal: 'basket',
    start: { x: 0.12, y: 0.08 },
    goalAt: { x: 0.56, y: 0.66 },
    terrain: [
      { x: 0.04, y: 0.22, w: 0.18, h: 0.08 },
      { x: 0.5, y: 0.7, w: 0.12, h: 0.08 },
    ],
    dangerY: 0.88,
    motor: 0.35,
    win: 0.08,
    precision: true,
    hint: { x: 0.22, y: 0.26, w: 0.3, h: 0.16 },
  },
  {
    id: 'rolling',
    stars: 3,
    ink: 1.35,
    actor: 'critter',
    goal: 'friend',
    start: { x: 0.12, y: 0.34 },
    goalAt: { x: 0.86, y: 0.5 },
    movers: [{ kind: 'boulder', x: 0.5, y: 0.58, range: 0.12, speed: 1.3 }],
    terrain: [
      { x: 0.02, y: 0.52, w: 0.22, h: 0.12 },
      { x: 0.76, y: 0.52, w: 0.22, h: 0.12 },
    ],
    dangerY: 0.82,
    motor: 1.25,
    win: 0.12,
    hint: { x: 0.24, y: 0.4, w: 0.52, h: 0.08 },
  },
  {
    id: 'swing',
    stars: 3,
    ink: 1.2,
    actor: 'critter',
    goal: 'star',
    start: { x: 0.12, y: 0.46 },
    goalAt: { x: 0.86, y: 0.58 },
    movers: [{ kind: 'pendulum', x: 0.5, y: 0.18, range: 0.85, speed: 1.4, length: 0.28 }],
    terrain: [
      { x: 0.02, y: 0.66, w: 0.24, h: 0.12 },
      { x: 0.74, y: 0.66, w: 0.24, h: 0.12 },
    ],
    dangerY: 0.88,
    motor: 1.3,
    win: 0.12,
    hint: { x: 0.26, y: 0.62, w: 0.48, h: 0.06 },
  },
  {
    id: 'cup',
    stars: 3,
    ink: 1.15,
    actor: 'ball',
    goal: 'basket',
    start: { x: 0.14, y: 0.1 },
    goalAt: { x: 0.71, y: 0.66 },
    precision: true,
    terrain: [
      { x: 0.04, y: 0.24, w: 0.2, h: 0.08 },
      { x: 0.66, y: 0.7, w: 0.1, h: 0.08 },
    ],
    dangerY: 0.86,
    motor: 0.25,
    win: 0.055,
    hint: { x: 0.24, y: 0.28, w: 0.42, h: 0.12 },
  },
  {
    id: 'target',
    stars: 3,
    ink: 0.7,
    actor: 'critter',
    goal: 'cheese',
    start: { x: 0.12, y: 0.48 },
    goalAt: { x: 0.42, y: 0.58 },
    precision: true,
    terrain: [{ x: 0.02, y: 0.66, w: 0.48, h: 0.12 }],
    dangerY: 0.88,
    motor: 1.15,
    win: 0.07,
    hint: { x: 0.46, y: 0.5, w: 0.04, h: 0.16 },
  },
]


/**
 * Extra bridge-game levels (2–6). Each star set gets its own gentle → trickier versions.
 * Coordinates are 0–1 across the 16:9 board.
 */
const BRIDGE_LEVELS: Level[] = [
  // ---- 1 star: no ink limit, friendly gaps ----
  {
    id: 'bridge-wide', bridge: 2, actor: 'critter', goal: 'star',
    start: { x: 0.14, y: 0.42 }, goalAt: { x: 0.84, y: 0.56 },
    terrain: [{ x: 0.02, y: 0.6, w: 0.3, h: 0.14 }, { x: 0.68, y: 0.6, w: 0.3, h: 0.14 }],
    dangerY: 0.86, motor: 1.45, win: 0.15, hint: { x: 0.3, y: 0.56, w: 0.4, h: 0.06 },
  },
  {
    id: 'bridge-step', bridge: 3, actor: 'critter', goal: 'star',
    start: { x: 0.15, y: 0.32 }, goalAt: { x: 0.8, y: 0.6 },
    terrain: [{ x: 0.02, y: 0.48, w: 0.36, h: 0.12 }, { x: 0.62, y: 0.66, w: 0.36, h: 0.12 }],
    dangerY: 0.9, motor: 1.35, win: 0.16, hint: { x: 0.36, y: 0.5, w: 0.28, h: 0.08 },
  },
  {
    id: 'bridge-island', bridge: 4, actor: 'critter', goal: 'star',
    start: { x: 0.12, y: 0.42 }, goalAt: { x: 0.88, y: 0.56 },
    terrain: [
      { x: 0.02, y: 0.6, w: 0.24, h: 0.14 },
      { x: 0.41, y: 0.6, w: 0.18, h: 0.14 },
      { x: 0.74, y: 0.6, w: 0.24, h: 0.14 },
    ],
    dangerY: 0.86, motor: 1.45, win: 0.13, hint: { x: 0.25, y: 0.56, w: 0.5, h: 0.06 },
  },
  {
    id: 'bridge-star', bridge: 5, actor: 'critter', goal: 'home',
    start: { x: 0.14, y: 0.42 }, goalAt: { x: 0.84, y: 0.55 },
    collect: [{ x: 0.5, y: 0.52 }],
    terrain: [{ x: 0.02, y: 0.6, w: 0.3, h: 0.14 }, { x: 0.68, y: 0.6, w: 0.3, h: 0.14 }],
    dangerY: 0.86, motor: 1.4, win: 0.14, hint: { x: 0.3, y: 0.5, w: 0.4, h: 0.1 },
  },
  {
    id: 'bridge-hill', bridge: 6, actor: 'critter', goal: 'star',
    start: { x: 0.14, y: 0.58 }, goalAt: { x: 0.82, y: 0.3 },
    terrain: [{ x: 0.02, y: 0.74, w: 0.34, h: 0.12 }, { x: 0.66, y: 0.36, w: 0.32, h: 0.1 }],
    dangerY: 0.94, motor: 1.2, win: 0.14, hint: { x: 0.34, y: 0.4, w: 0.34, h: 0.12 },
  },

  // ---- 2 stars: ink bar, wider gaps ----
  {
    id: 'bridge-wide', bridge: 2, stars: 2, ink: 1.2, actor: 'critter', goal: 'star',
    start: { x: 0.12, y: 0.42 }, goalAt: { x: 0.87, y: 0.56 },
    terrain: [{ x: 0.02, y: 0.6, w: 0.22, h: 0.14 }, { x: 0.76, y: 0.6, w: 0.22, h: 0.14 }],
    dangerY: 0.86, motor: 1.4, win: 0.13, hint: { x: 0.23, y: 0.56, w: 0.54, h: 0.06 },
  },
  {
    id: 'bridge-step', bridge: 3, stars: 2, ink: 1.35, actor: 'critter', goal: 'star',
    start: { x: 0.13, y: 0.22 }, goalAt: { x: 0.82, y: 0.64 },
    terrain: [{ x: 0.02, y: 0.36, w: 0.28, h: 0.1 }, { x: 0.66, y: 0.7, w: 0.32, h: 0.12 }],
    dangerY: 0.9, motor: 1.25, win: 0.15, hint: { x: 0.28, y: 0.38, w: 0.4, h: 0.1 },
  },
  {
    id: 'bridge-island', bridge: 4, stars: 2, ink: 1.3, actor: 'critter', goal: 'star',
    start: { x: 0.1, y: 0.42 }, goalAt: { x: 0.9, y: 0.56 },
    terrain: [
      { x: 0.02, y: 0.6, w: 0.2, h: 0.14 },
      { x: 0.42, y: 0.6, w: 0.16, h: 0.14 },
      { x: 0.78, y: 0.6, w: 0.2, h: 0.14 },
    ],
    dangerY: 0.86, motor: 1.4, win: 0.12, hint: { x: 0.21, y: 0.56, w: 0.58, h: 0.06 },
  },
  {
    id: 'bridge-star', bridge: 5, stars: 2, ink: 1.3, actor: 'critter', goal: 'home',
    start: { x: 0.12, y: 0.42 }, goalAt: { x: 0.87, y: 0.55 },
    collect: [{ x: 0.5, y: 0.5 }],
    terrain: [{ x: 0.02, y: 0.62, w: 0.24, h: 0.12 }, { x: 0.74, y: 0.62, w: 0.24, h: 0.12 }],
    dangerY: 0.86, motor: 1.4, win: 0.13, hint: { x: 0.25, y: 0.5, w: 0.5, h: 0.1 },
  },
  {
    id: 'bridge-hill', bridge: 6, stars: 2, ink: 1.5, actor: 'critter', goal: 'star',
    start: { x: 0.12, y: 0.6 }, goalAt: { x: 0.84, y: 0.24 },
    terrain: [{ x: 0.02, y: 0.76, w: 0.28, h: 0.12 }, { x: 0.7, y: 0.3, w: 0.28, h: 0.1 }],
    dangerY: 0.95, motor: 1.15, win: 0.13, hint: { x: 0.28, y: 0.34, w: 0.44, h: 0.14 },
  },

  // ---- 3 stars: tight ink, star pickups, a rolling boulder, a swinging pendulum ----
  {
    id: 'bridge-wide', bridge: 2, stars: 3, ink: 1.1, actor: 'critter', goal: 'star',
    start: { x: 0.1, y: 0.42 }, goalAt: { x: 0.89, y: 0.55 },
    collect: [{ x: 0.5, y: 0.52 }],
    terrain: [{ x: 0.02, y: 0.58, w: 0.18, h: 0.12 }, { x: 0.8, y: 0.58, w: 0.18, h: 0.12 }],
    dangerY: 0.84, motor: 1.35, win: 0.12, hint: { x: 0.2, y: 0.5, w: 0.6, h: 0.08 },
  },
  {
    id: 'bridge-step', bridge: 3, stars: 3, ink: 1.3, actor: 'critter', goal: 'star',
    start: { x: 0.12, y: 0.18 }, goalAt: { x: 0.84, y: 0.66 },
    terrain: [{ x: 0.02, y: 0.32, w: 0.24, h: 0.1 }, { x: 0.68, y: 0.72, w: 0.3, h: 0.12 }],
    dangerY: 0.92, motor: 1.2, win: 0.14, hint: { x: 0.25, y: 0.34, w: 0.45, h: 0.12 },
  },
  {
    id: 'bridge-island', bridge: 4, stars: 3, ink: 1.25, actor: 'critter', goal: 'star',
    start: { x: 0.1, y: 0.42 }, goalAt: { x: 0.9, y: 0.56 },
    terrain: [
      { x: 0.02, y: 0.6, w: 0.18, h: 0.14 },
      { x: 0.44, y: 0.6, w: 0.12, h: 0.14 },
      { x: 0.8, y: 0.6, w: 0.18, h: 0.14 },
    ],
    dangerY: 0.86, motor: 1.35, win: 0.12, hint: { x: 0.19, y: 0.56, w: 0.62, h: 0.06 },
  },
  {
    id: 'bridge-star', bridge: 5, stars: 3, ink: 1.3, actor: 'critter', goal: 'home',
    start: { x: 0.12, y: 0.36 }, goalAt: { x: 0.87, y: 0.5 },
    collect: [{ x: 0.5, y: 0.44 }],
    movers: [{ kind: 'boulder', x: 0.5, y: 0.62, range: 0.1, speed: 1.2 }],
    terrain: [{ x: 0.02, y: 0.52, w: 0.22, h: 0.12 }, { x: 0.76, y: 0.52, w: 0.22, h: 0.12 }],
    dangerY: 0.82, motor: 1.25, win: 0.12, hint: { x: 0.24, y: 0.42, w: 0.52, h: 0.08 },
  },
  {
    id: 'bridge-hill', bridge: 6, stars: 3, ink: 1.3, actor: 'critter', goal: 'star',
    start: { x: 0.12, y: 0.5 }, goalAt: { x: 0.86, y: 0.58 },
    movers: [{ kind: 'pendulum', x: 0.5, y: 0.16, range: 0.85, speed: 1.4, length: 0.28 }],
    terrain: [{ x: 0.02, y: 0.66, w: 0.24, h: 0.12 }, { x: 0.74, y: 0.66, w: 0.24, h: 0.12 }],
    dangerY: 0.88, motor: 1.3, win: 0.12, hint: { x: 0.26, y: 0.62, w: 0.48, h: 0.06 },
  },
]

const ALL_LEVELS: Level[] = [...LEVELS, ...BRIDGE_LEVELS]

export function levelsFor(stars: 1 | 2 | 3): Level[] {
  const list = ALL_LEVELS.filter((level) => (level.stars ?? 1) === stars)
  // Bridge levels first (in bridge order), then the other adventures as before.
  const bridges = list.filter((level) => level.bridge).sort((a, b) => (a.bridge ?? 0) - (b.bridge ?? 0))
  return [...bridges, ...list.filter((level) => !level.bridge)]
}

export const BRIDGE_COUNT = 6

/** Index of bridge level `n` (1-based) within a star set. */
export function bridgeIndex(n: number, stars: 1 | 2 | 3): number {
  const index = levelsFor(stars).findIndex((level) => level.bridge === n)
  return index < 0 ? 0 : index
}

/**
 * Where "next" goes. After a bridge level, go to the next bridge level and wrap
 * from 6 back to 1 (the other adventures stay reachable from the level picker).
 * Elsewhere, step through the set as before.
 */
export function nextAdventureIndex(index: number, stars: 1 | 2 | 3): number {
  const list = levelsFor(stars)
  const count = list.length || 1
  const safe = ((index % count) + count) % count
  const current = list[safe]
  if (current?.bridge) {
    const bridges = list.filter((level) => level.bridge).length
    return (safe + 1) % bridges
  }
  return (safe + 1) % count
}

export function levelAt(index: number, stars: 1 | 2 | 3 = 1): Level {
  const list = levelsFor(stars)
  const count = list.length || 1
  const safe = ((index % count) + count) % count
  return list[safe] ?? ALL_LEVELS[0]
}

export function inkBudget(level: Level): number {
  return level.ink && level.ink > 0 ? level.ink : Number.POSITIVE_INFINITY
}

export function strokeLength(points: { x: number; y: number }[]): number {
  let total = 0
  for (let i = 1; i < points.length; i += 1) {
    total += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y)
  }
  return total
}
