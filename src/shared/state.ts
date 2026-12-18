import { piecesForPreset } from './presets'
import { levelsFor, nextAdventureIndex } from './levels'
import {
  CREATURE_CAP,
  CREATURE_KINDS,
  type Action,
  type Creature,
  type CreatureKind,
  type MarblePiece,
  type Mode,
  type PieceKind,
  type RoomState,
  type Stroke,
  type TemplateId,
  type WorldId,
} from './types'

const MODES: Mode[] = ['worlds', 'adventure', 'marble']
const WORLDS: WorldId[] = ['ocean', 'space', 'jungle', 'meadow', 'castle']
const TEMPLATES: TemplateId[] = [...CREATURE_KINDS, 'free']
const PIECES: PieceKind[] = ['ramp-left', 'ramp-right', 'bumper', 'spinner']

export function hydrateState(state: Partial<RoomState> | null | undefined): RoomState {
  const base = defaultState()
  const incoming = state ?? {}
  return {
    ...base,
    ...incoming,
    adventureStrokes: Array.isArray(incoming.adventureStrokes) ? incoming.adventureStrokes : [],
    adventureFails: typeof incoming.adventureFails === 'number' ? incoming.adventureFails : 0,
    adventureStars: incoming.adventureStars === 2 || incoming.adventureStars === 3 ? incoming.adventureStars : 1,
    creatures: Array.isArray(incoming.creatures) ? incoming.creatures : [],
    pieces: Array.isArray(incoming.pieces) ? incoming.pieces : [],
  }
}

export function defaultState(): RoomState {
  return {
    mode: 'worlds',
    world: 'ocean',
    creatures: [],
    adventureIndex: 0,
    adventurePhase: 'prompt',
    adventureStrokes: [],
    adventureFails: 0,
    adventureStars: 1,
    lastSolution: null,
    pieces: [],
    preset: 'free',
    starLayout: 'free',
  }
}

export function reduce(state: RoomState, action: Action): RoomState {
  state = hydrateState(state)
  switch (action.type) {
    case 'set-mode': {
      const world = action.world && WORLDS.includes(action.world) ? action.world : state.world
      return { ...state, mode: action.mode, world }
    }
    case 'set-world':
      return { ...state, mode: 'worlds', world: action.world }
    case 'drawing': {
      if (state.mode === 'adventure') return state
      if (state.mode !== 'worlds') return state
      if (state.creatures.some((creature) => creature.id === action.creature.id)) return state
      const creatures = [...state.creatures, action.creature].slice(-CREATURE_CAP)
      return { ...state, creatures }
    }
    case 'clear-creatures':
      return { ...state, creatures: [] }
    case 'creature-remove':
      if (!state.creatures.some((creature) => creature.id === action.id)) return state
      return { ...state, creatures: state.creatures.filter((creature) => creature.id !== action.id) }
    case 'munch-start':
      // The muncher is a wall animation; room state only changes as each drawing is eaten.
      return state
    case 'adventure-stroke': {
      if (state.adventureStrokes.some((stroke) => stroke.id === action.stroke.id)) return state
      if (state.adventureStrokes.length >= 16) return state
      return { ...state, adventureStrokes: [...state.adventureStrokes, action.stroke], adventurePhase: 'prompt' }
    }
    case 'adventure-result':
      if (action.result === 'success') return { ...state, adventurePhase: 'celebrate' }
      return { ...state, adventureFails: state.adventureFails + 1, adventureStrokes: [], adventurePhase: 'prompt' }
    case 'adventure-clear':
      return { ...state, adventureStrokes: [], adventureFails: 0, adventurePhase: 'prompt' }
    case 'set-stars':
      if (action.stars === state.adventureStars) return state
      return {
        ...state,
        adventureStars: action.stars,
        adventureIndex: 0,
        adventurePhase: 'prompt',
        adventureStrokes: [],
        adventureFails: 0,
      }
    case 'adventure-next':
      // Only a won adventure moves on, so a button, the remote and the auto-advance can never skip a level.
      if (state.adventurePhase !== 'celebrate') return state
      return {
        ...state,
        adventureIndex: nextAdventureIndex(state.adventureIndex, state.adventureStars),
        adventurePhase: 'prompt',
        adventureStrokes: [],
        adventureFails: 0,
        lastSolution: null,
      }
    case 'adventure-goto': {
      const count = levelsFor(state.adventureStars).length || 1
      const index = ((Math.floor(action.index) % count) + count) % count
      return { ...state, adventureIndex: index, adventurePhase: 'prompt', adventureStrokes: [], adventureFails: 0, lastSolution: null }
    }
    case 'marble-add': {
      if (state.pieces.length >= 16) return state
      if (state.pieces.some((piece) => piece.id === action.piece.id)) return state
      return { ...state, preset: 'custom', pieces: [...state.pieces, action.piece] }
    }
    case 'marble-remove':
      return {
        ...state,
        preset: 'custom',
        pieces: state.pieces.filter((piece) => piece.id !== action.id),
      }
    case 'marble-clear':
      return { ...state, pieces: [], preset: 'free', starLayout: 'free' }
    case 'marble-preset':
      return {
        ...state,
        preset: action.preset,
        starLayout: action.preset,
        pieces: piecesForPreset(action.preset),
      }
    case 'marble-drop':
      return state
    default:
      return state
  }
}

function isKind(value: unknown): value is CreatureKind {
  return typeof value === 'string' && (CREATURE_KINDS as string[]).includes(value)
}

function isTemplate(value: unknown): value is TemplateId {
  return typeof value === 'string' && (TEMPLATES as string[]).includes(value)
}

function isPiece(value: unknown): value is MarblePiece {
  if (!value || typeof value !== 'object') return false
  const piece = value as MarblePiece
  return (
    typeof piece.id === 'string' &&
    piece.id.length > 0 &&
    piece.id.length < 40 &&
    PIECES.includes(piece.kind) &&
    typeof piece.x === 'number' &&
    typeof piece.y === 'number' &&
    piece.x >= 0 &&
    piece.x <= 1 &&
    piece.y >= 0 &&
    piece.y <= 1
  )
}

function isCreature(value: unknown): value is Creature {
  if (!value || typeof value !== 'object') return false
  const creature = value as Creature
  return (
    typeof creature.id === 'string' &&
    creature.id.length > 0 &&
    creature.id.length < 40 &&
    isTemplate(creature.template) &&
    isKind(creature.kind) &&
    typeof creature.image === 'string' &&
    creature.image.startsWith('data:image/') &&
    creature.image.length < 500_000 &&
    typeof creature.createdAt === 'number' &&
    (creature.color === undefined || (typeof creature.color === 'string' && creature.color.length < 20))
  )
}

function isStroke(value: unknown): value is Stroke {
  if (!value || typeof value !== 'object') return false
  const stroke = value as Stroke
  return (
    typeof stroke.id === 'string' &&
    stroke.id.length > 0 &&
    stroke.id.length < 40 &&
    typeof stroke.color === 'string' &&
    stroke.color.length < 20 &&
    Array.isArray(stroke.points) &&
    stroke.points.length >= 2 &&
    stroke.points.length <= 500 &&
    stroke.points.every((point) => typeof point.x === 'number' && typeof point.y === 'number' && point.x >= 0 && point.x <= 1 && point.y >= 0 && point.y <= 1)
  )
}

export function sanitizeAction(value: unknown): Action | null {
  if (!value || typeof value !== 'object') return null
  const action = value as Action
  switch (action.type) {
    case 'set-mode':
      if (!MODES.includes(action.mode)) return null
      if (action.world !== undefined && !WORLDS.includes(action.world)) return null
      return { type: 'set-mode', mode: action.mode, world: action.world }
    case 'set-world':
      if (!WORLDS.includes(action.world)) return null
      return { type: 'set-world', world: action.world }
    case 'drawing':
      if (!isCreature(action.creature)) return null
      return { type: 'drawing', creature: action.creature }
    case 'clear-creatures':
      return { type: 'clear-creatures' }
    case 'creature-remove':
      if (typeof action.id !== 'string' || action.id.length === 0 || action.id.length > 40) return null
      return { type: 'creature-remove', id: action.id }
    case 'munch-start':
      return { type: 'munch-start' }
    case 'adventure-stroke':
      if (!isStroke(action.stroke)) return null
      return { type: 'adventure-stroke', stroke: action.stroke }
    case 'adventure-result':
      if (action.result !== 'fail' && action.result !== 'success') return null
      return { type: 'adventure-result', result: action.result }
    case 'adventure-clear':
      return { type: 'adventure-clear' }
    case 'adventure-next':
      return { type: 'adventure-next' }
    case 'adventure-goto':
      if (typeof action.index !== 'number' || !Number.isInteger(action.index) || action.index < 0 || action.index > 99) return null
      return { type: 'adventure-goto', index: action.index }
    case 'set-stars':
      if (action.stars !== 1 && action.stars !== 2 && action.stars !== 3) return null
      return { type: 'set-stars', stars: action.stars }
    case 'marble-add':
      if (!isPiece(action.piece)) return null
      return { type: 'marble-add', piece: action.piece }
    case 'marble-remove':
      if (typeof action.id !== 'string' || action.id.length > 40) return null
      return { type: 'marble-remove', id: action.id }
    case 'marble-clear':
      return { type: 'marble-clear' }
    case 'marble-preset':
      if (action.preset !== 'free' && action.preset !== 'slide' && action.preset !== 'bump' && action.preset !== 'mill' && action.preset !== 'zigzag') {
        return null
      }
      return { type: 'marble-preset', preset: action.preset }
    case 'marble-drop':
      if (typeof action.burst !== 'boolean') return null
      return { type: 'marble-drop', burst: action.burst }
    default:
      return null
  }
}
