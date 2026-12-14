import type { MarblePiece, PieceKind } from './types'

export interface Preset {
  id: string
  name: string
  hint: string
  pieces: Array<{ kind: PieceKind; x: number; y: number }>
  stars: Array<{ x: number; y: number }>
}

export const PRESETS: Preset[] = [
  {
    id: 'free',
    name: 'Free Play',
    hint: 'Build any path you like',
    pieces: [],
    stars: [
      { x: 0.32, y: 0.34 },
      { x: 0.68, y: 0.42 },
    ],
  },
  {
    id: 'slide',
    name: 'Slide & Star',
    hint: 'A gentle zigzag to the chest',
    pieces: [
      { kind: 'ramp-right', x: 0.34, y: 0.24 },
      { kind: 'ramp-left', x: 0.66, y: 0.44 },
    ],
    stars: [
      { x: 0.5, y: 0.34 },
      { x: 0.58, y: 0.56 },
    ],
  },
  {
    id: 'bump',
    name: 'Bumper Bay',
    hint: 'Boing from bumper to bumper',
    pieces: [
      { kind: 'bumper', x: 0.32, y: 0.26 },
      { kind: 'bumper', x: 0.52, y: 0.22 },
      { kind: 'bumper', x: 0.7, y: 0.32 },
      { kind: 'ramp-left', x: 0.48, y: 0.5 },
    ],
    stars: [
      { x: 0.42, y: 0.36 },
      { x: 0.62, y: 0.46 },
    ],
  },
  {
    id: 'mill',
    name: 'Windmill',
    hint: 'A slow spinner gives the marble a nudge',
    pieces: [
      { kind: 'ramp-right', x: 0.3, y: 0.22 },
      { kind: 'spinner', x: 0.52, y: 0.4 },
      { kind: 'ramp-left', x: 0.7, y: 0.56 },
    ],
    stars: [
      { x: 0.4, y: 0.32 },
      { x: 0.62, y: 0.48 },
    ],
  },
  {
    id: 'zigzag',
    name: 'Zigzag Stars',
    hint: 'Catch every star on the way down',
    pieces: [
      { kind: 'ramp-right', x: 0.28, y: 0.18 },
      { kind: 'ramp-left', x: 0.62, y: 0.32 },
      { kind: 'ramp-right', x: 0.36, y: 0.48 },
      { kind: 'bumper', x: 0.58, y: 0.58 },
    ],
    stars: [
      { x: 0.42, y: 0.24 },
      { x: 0.5, y: 0.4 },
      { x: 0.46, y: 0.58 },
    ],
  },
]

const byId = new Map(PRESETS.map((preset) => [preset.id, preset]))

export function presetById(id: string): Preset {
  return byId.get(id) ?? PRESETS[0]
}

export function piecesForPreset(id: string): MarblePiece[] {
  return presetById(id).pieces.map((piece, index) => ({
    id: `${id}-${index}`,
    kind: piece.kind,
    x: piece.x,
    y: piece.y,
  }))
}

export function starsForLayout(id: string): Array<{ x: number; y: number }> {
  return presetById(id).stars
}

export function presetName(id: string): string {
  if (id === 'custom') return 'Your Marble Run'
  return presetById(id).name
}
