import type { CreatureKind } from '../shared/types'

const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5]

class Soundboard {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private note = 0
  muted = false
  unlocked = false

  private ensure(): AudioContext | null {
    if (typeof window === 'undefined') return null
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctx) return null
    if (!this.ctx) {
      this.ctx = new Ctx()
      this.master = this.ctx.createGain()
      this.master.gain.value = this.muted ? 0 : 0.32
      this.master.connect(this.ctx.destination)
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume()
    return this.ctx
  }

  unlock() {
    const ctx = this.ensure()
    if (ctx && ctx.state === 'running') this.unlocked = true
  }

  setMuted(muted: boolean) {
    this.muted = muted
    if (!this.master || !this.ctx) return
    this.master.gain.setTargetAtTime(muted ? 0 : 0.32, this.ctx.currentTime, 0.02)
  }

  private tone(freq: number, dur: number, type: OscillatorType, gain = 0.2, delay = 0) {
    const ctx = this.ensure()
    if (!ctx || !this.master) return
    const t = ctx.currentTime + delay
    const osc = ctx.createOscillator()
    const amp = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, t)
    amp.gain.setValueAtTime(0.0001, t)
    amp.gain.exponentialRampToValueAtTime(gain, t + 0.02)
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    osc.connect(amp)
    amp.connect(this.master)
    osc.start(t)
    osc.stop(t + dur + 0.02)
  }

  private noise(dur: number, freq: number, q: number, gain: number) {
    const ctx = this.ensure()
    if (!ctx || !this.master) return
    const length = Math.floor(ctx.sampleRate * dur)
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1
    const src = ctx.createBufferSource()
    src.buffer = buffer
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(freq, ctx.currentTime)
    filter.frequency.exponentialRampToValueAtTime(Math.max(120, freq * 0.4), ctx.currentTime + dur)
    filter.Q.value = q
    const amp = ctx.createGain()
    amp.gain.setValueAtTime(gain, ctx.currentTime)
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur)
    src.connect(filter)
    filter.connect(amp)
    amp.connect(this.master)
    src.start()
    src.stop(ctx.currentTime + dur)
  }

  chime() {
    const freq = PENTA[this.note % PENTA.length]
    this.note += 1
    this.tone(freq, 0.28, 'triangle', 0.18)
    this.tone(freq * 2, 0.18, 'sine', 0.05)
  }

  splash() {
    this.noise(0.28, 900, 0.7, 0.12)
    this.tone(320, 0.18, 'sine', 0.08)
    this.tone(480, 0.22, 'triangle', 0.05, 0.04)
  }

  whoosh() {
    this.noise(0.45, 1400, 0.6, 0.1)
    this.tone(220, 0.3, 'sawtooth', 0.03)
    this.tone(660, 0.16, 'triangle', 0.06, 0.05)
  }

  thump() {
    this.tone(140, 0.22, 'sine', 0.2)
    this.tone(220, 0.12, 'triangle', 0.06, 0.03)
  }

  boing() {
    this.tone(420, 0.18, 'sine', 0.16)
    this.tone(220, 0.28, 'triangle', 0.12, 0.08)
    this.splash()
  }

  sparkle() {
    ;[880, 1174, 1568, 2093].forEach((freq, index) => this.tone(freq, 0.22, 'triangle', 0.14, index * 0.05))
    this.tone(2637, 0.28, 'sine', 0.06, 0.16)
  }

  poof() {
    this.noise(0.35, 700, 0.5, 0.16)
    this.tone(180, 0.2, 'sine', 0.1)
  }

  fanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5]
    notes.forEach((freq, index) => this.tone(freq, 0.42, 'triangle', 0.16, index * 0.11))
    this.noise(0.35, 2400, 0.4, 0.05)
  }

  /** Soft two-note giggle: up then down, repeated. Friendly, never a "fail" sound. */
  giggle() {
    const base = 620
    for (let i = 0; i < 3; i += 1) {
      this.tone(base + i * 40, 0.12, 'sine', 0.16, i * 0.16)
      this.tone((base + i * 40) * 1.25, 0.1, 'triangle', 0.08, i * 0.16 + 0.07)
    }
  }

  /** Gentle "boing" hop for a near miss: playful, not sad. */
  hop() {
    const ctx = this.ensure()
    if (!ctx || !this.master) return
    const t = ctx.currentTime
    const osc = ctx.createOscillator()
    const amp = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(260, t)
    osc.frequency.exponentialRampToValueAtTime(620, t + 0.22)
    amp.gain.setValueAtTime(0.0001, t)
    amp.gain.exponentialRampToValueAtTime(0.18, t + 0.03)
    amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.4)
    osc.connect(amp)
    amp.connect(this.master)
    osc.start(t)
    osc.stop(t + 0.42)
  }

  /** Little hello tune when a drawing comes alive. */
  hello() {
    ;[659.25, 783.99, 1046.5].forEach((freq, index) => this.tone(freq, 0.26, 'triangle', 0.13, index * 0.13))
  }

  /** Playful "nom" chomp: a soft low blip closing down, silly rather than scary. */
  munch() {
    const ctx = this.ensure()
    if (!ctx || !this.master) return
    for (let i = 0; i < 2; i += 1) {
      const t = ctx.currentTime + i * 0.13
      const osc = ctx.createOscillator()
      const amp = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(520, t)
      osc.frequency.exponentialRampToValueAtTime(180, t + 0.1)
      amp.gain.setValueAtTime(0.0001, t)
      amp.gain.exponentialRampToValueAtTime(0.2, t + 0.015)
      amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.12)
      osc.connect(amp)
      amp.connect(this.master)
      osc.start(t)
      osc.stop(t + 0.14)
    }
  }

  spawn(kind: CreatureKind) {
    if (kind === 'rocket' || kind === 'ufo') this.whoosh()
    else if (kind === 'planet') this.tone(392, 0.4, 'sine', 0.1)
    else if (kind === 'dino' || kind === 'critter') this.thump()
    else this.splash()
  }
}

export const sfx = new Soundboard()
