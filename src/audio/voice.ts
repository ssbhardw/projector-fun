import { sfx } from './sfx'

/**
 * Warm, slow, sing-song voice for under-5s (Ms Rachel style: slow pace, simple words, repeated phrases).
 * Uses the browser's built-in speechSynthesis. Only speaks after the wall's tap-to-start has unlocked sound.
 */
type Phrase = string | string[]

let voice: SpeechSynthesisVoice | null = null
let enabled = false

function pickVoice() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  const voices = window.speechSynthesis.getVoices()
  const english = voices.filter((v) => /^en/i.test(v.lang))
  const warm = /(samantha|karen|victoria|female|woman|zira|google uk english female|google us english|aria|jenny|sonia)/i
  voice = english.find((v) => warm.test(v.name)) ?? english[0] ?? null
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  pickVoice()
  window.speechSynthesis.addEventListener?.('voiceschanged', pickVoice)
}

function utter(text: string) {
  const u = new SpeechSynthesisUtterance(text)
  if (voice) u.voice = voice
  u.rate = 0.85
  u.pitch = 1.35
  u.volume = 0.95
  u.lang = voice?.lang || 'en-US'
  return u
}

export const kidVoice = {
  /** Call from the tap-to-start gesture so later speech is allowed. */
  unlock() {
    enabled = true
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    pickVoice()
    // Prime the engine inside the gesture with a silent utterance.
    try {
      const silent = utter(' ')
      silent.volume = 0
      window.speechSynthesis.speak(silent)
    } catch {
      /* ignore */
    }
  },
  get ready() {
    return enabled && sfx.unlocked
  },
  /** Speak one phrase, or a few short phrases with a pause between them. */
  say(phrase: Phrase, opts: { interrupt?: boolean; delayMs?: number } = {}) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    if (!enabled || sfx.muted) return
    const parts = Array.isArray(phrase) ? phrase : [phrase]
    const run = () => {
      try {
        if (opts.interrupt !== false) window.speechSynthesis.cancel()
        for (const part of parts) window.speechSynthesis.speak(utter(part))
      } catch {
        /* ignore */
      }
    }
    if (opts.delayMs) window.setTimeout(run, opts.delayMs)
    else run()
  },
  stop() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel()
  },
}

function pick<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)]
}

export const phrases = {
  hello: () => pick<Phrase>([['Hello!', 'Hello, little friend!'], ['Hi!', 'Hi there!'], ['Ooh!', 'Look who is here!']]),
  giggleTap: () => pick<Phrase>([['Hee hee!'], ['Ha ha!'], ['Boing!'], ['Wheee!']]),
  win: () => pick<Phrase>([['You did it!', 'You did it! Yay!'], ['Yay!', 'You did it! Hooray!'], ['You did it!', 'Great drawing!']]),
  close: () => pick<Phrase>([['Ooh, so close!', 'Try again!'], ['So close!', 'You can do it! Try again!'], ['Ooh, almost!', 'Try again!']]),
  next: () => pick<Phrase>([['Here we go!'], ['Ready? Go!'], ['A new adventure!']]),
}

/** What each world buddy says when tapped (short, sing-song, repeated). */
const BUDDY_LINES: Record<string, Phrase[]> = {
  pip: [['Pip! Pip! Tweet tweet!'], ['Hello! I am Pip!']],
  fern: [['Fern says hop, hop!'], ['Hi! Rustle, rustle!']],
  nimbus: [['Nimbus floats, so soft!'], ['Whoosh! Up, up, up!']],
  morel: [['Morel says boop!'], ['Peekaboo! Hee hee!']],
  pebble: [['Pebble, slow and steady!'], ['Hello, friend!']],
  lumi: [['Lumi glows! Glow, glow!'], ['Twinkle, twinkle!']],
  surpriseflower: [['Pop! A surprise! Yay!'], ['Bloom! Ta-da!']],
  bramble: [['Bramble puffs hearts!'], ['Rawr! Love you!']],
  flutter: [['Flutter sprinkles sparkles!'], ['Twirl, twirl, sparkle!']],
  pippin: [['Pippin the brave! Hooray!'], ['Onward! Hip hip hooray!']],
  luna: [['Luna makes a rainbow!'], ['Clip clop! Rainbow!']],
  orin: [['Orin says hoo hoo!'], ['Good evening! Hoo hoo!']],
  rosalind: [['Rosalind says hello, hello!'], ['Welcome to the castle!']],
}

export function buddyPhrase(id: string): Phrase {
  const lines = BUDDY_LINES[id]
  return lines ? pick(lines) : phrases.giggleTap()
}
