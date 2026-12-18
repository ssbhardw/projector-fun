export type Mode = 'worlds' | 'adventure' | 'marble'

export type WorldId = 'ocean' | 'space' | 'jungle' | 'meadow' | 'castle'

export type TemplateId =
  | 'fish'
  | 'turtle'
  | 'shark'
  | 'rocket'
  | 'ufo'
  | 'planet'
  | 'dino'
  | 'critter'
  | 'pip'
  | 'fern'
  | 'nimbus'
  | 'pebble'
  | 'bramble'
  | 'rosalind'
  | 'castle'
  | 'crown'
  | 'free'

export type CreatureKind = Exclude<TemplateId, 'free'>

export type PieceKind = 'ramp-left' | 'ramp-right' | 'bumper' | 'spinner'

export interface Creature {
  id: string
  template: TemplateId
  kind: CreatureKind
  image: string
  createdAt: number
  color?: string
}

export interface StrokePoint {
  x: number
  y: number
}

export interface Stroke {
  id: string
  color: string
  points: StrokePoint[]
}

export interface MarblePiece {
  id: string
  kind: PieceKind
  x: number
  y: number
}

export interface Solution {
  image: string
  template: TemplateId
}

export interface RoomState {
  mode: Mode
  world: WorldId
  creatures: Creature[]
  adventureIndex: number
  adventurePhase: 'prompt' | 'celebrate'
  adventureStrokes: Stroke[]
  adventureFails: number
  adventureStars: 1 | 2 | 3
  lastSolution: Solution | null
  pieces: MarblePiece[]
  preset: string
  starLayout: string
}

export interface Peers {
  walls: number
  tablets: number
}

export type Action =
  | { type: 'set-mode'; mode: Mode; world?: WorldId }
  | { type: 'set-world'; world: WorldId }
  | { type: 'drawing'; creature: Creature }
  | { type: 'clear-creatures' }
  | { type: 'adventure-stroke'; stroke: Stroke }
  | { type: 'adventure-result'; result: 'fail' | 'success' }
  | { type: 'adventure-clear' }
  | { type: 'adventure-next' }
  | { type: 'adventure-goto'; index: number }
  | { type: 'creature-remove'; id: string }
  | { type: 'munch-start' }
  | { type: 'set-stars'; stars: 1 | 2 | 3 }
  | { type: 'marble-add'; piece: MarblePiece }
  | { type: 'marble-remove'; id: string }
  | { type: 'marble-clear' }
  | { type: 'marble-preset'; preset: string }
  | { type: 'marble-drop'; burst: boolean }

export type NetMsg =
  | { type: 'action'; mid: string; clientId: string; action: Action }
  | { type: 'snapshot'; state: RoomState; peers: Peers }
  | { type: 'peers'; peers: Peers }
  | { type: 'request-snapshot'; mid: string; clientId: string }

export const CREATURE_CAP = 28

export const CREATURE_KINDS: CreatureKind[] = [
  'fish',
  'turtle',
  'shark',
  'rocket',
  'ufo',
  'planet',
  'dino',
  'critter',
  'pip',
  'fern',
  'nimbus',
  'pebble',
  'bramble',
  'rosalind',
  'castle',
  'crown',
]

export const TEMPLATE_CHOICES: { id: TemplateId; label: string }[] = [
  { id: 'fish', label: 'Fish' },
  { id: 'turtle', label: 'Turtle' },
  { id: 'shark', label: 'Shark' },
  { id: 'rocket', label: 'Rocket' },
  { id: 'ufo', label: 'UFO' },
  { id: 'planet', label: 'Planet' },
  { id: 'dino', label: 'Dino' },
  { id: 'critter', label: 'Critter' },
  { id: 'pip', label: 'Pip' },
  { id: 'fern', label: 'Fern' },
  { id: 'nimbus', label: 'Nimbus' },
  { id: 'pebble', label: 'Pebble' },
  { id: 'bramble', label: 'Bramble' },
  { id: 'rosalind', label: 'Rosalind' },
  { id: 'castle', label: 'Castle' },
  { id: 'crown', label: 'Crown' },
  { id: 'free', label: 'Free Draw' },
]

export function templatesFor(world: WorldId): TemplateId[] {
  if (world === 'ocean') return ['fish', 'turtle', 'shark', 'free', 'dino', 'critter', 'rocket', 'ufo', 'planet']
  if (world === 'space') return ['rocket', 'ufo', 'planet', 'free', 'fish', 'turtle', 'shark', 'dino', 'critter']
  if (world === 'meadow') return ['pip', 'fern', 'nimbus', 'pebble', 'free', 'critter', 'dino', 'fish', 'turtle']
  if (world === 'castle') return ['bramble', 'rosalind', 'castle', 'crown', 'free', 'critter', 'planet', 'fish', 'turtle']
  return ['dino', 'critter', 'free', 'fish', 'turtle', 'shark', 'rocket', 'ufo', 'planet']
}

export function resolveKind(template: TemplateId, world: WorldId): CreatureKind {
  if (template === 'free') {
    if (world === 'space') return 'rocket'
    if (world === 'jungle') return 'dino'
    if (world === 'meadow') return 'pip'
    if (world === 'castle') return 'bramble'
    return 'fish'
  }
  return template
}

export function labelForTemplate(id: TemplateId): string {
  return TEMPLATE_CHOICES.find((item) => item.id === id)?.label ?? 'Drawing'
}
