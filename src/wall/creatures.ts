import * as THREE from 'three'
import type { CreatureKind } from '../shared/types'

export interface CreatureAnim {
  kind: CreatureKind
  phase: number
  speed: number
  baseY: number
  dir: number
  wave: number
  waveSpeed: number
  bob: number
  hop: number
}

const MOTION: Record<CreatureKind, Omit<CreatureAnim, 'phase' | 'baseY' | 'dir'>> = {
  fish: { kind: 'fish', speed: 1.35, wave: 0.22, waveSpeed: 7.2, bob: 0.32, hop: 0 },
  shark: { kind: 'shark', speed: 1.9, wave: 0.28, waveSpeed: 8.4, bob: 0.22, hop: 0 },
  turtle: { kind: 'turtle', speed: 0.62, wave: 0.07, waveSpeed: 3.1, bob: 0.16, hop: 0 },
  rocket: { kind: 'rocket', speed: 2.25, wave: 0.03, waveSpeed: 4, bob: 0.42, hop: 0 },
  ufo: { kind: 'ufo', speed: 1.25, wave: 0.04, waveSpeed: 3.4, bob: 0.55, hop: 0 },
  planet: { kind: 'planet', speed: 0.38, wave: 0, waveSpeed: 1, bob: 0.18, hop: 0 },
  dino: { kind: 'dino', speed: 0.82, wave: 0.05, waveSpeed: 5, bob: 0, hop: 0.32 },
  critter: { kind: 'critter', speed: 1.05, wave: 0.07, waveSpeed: 6, bob: 0, hop: 0.42 },
}

function imageSize(texture: THREE.Texture): { width: number; height: number } {
  const image = texture.image as { width?: number; height?: number } | undefined
  return { width: image?.width || 512, height: image?.height || 512 }
}

function planeSize(kind: CreatureKind, aspect: number): { width: number; height: number } {
  let height = kind === 'planet' ? 2.8 : kind === 'dino' || kind === 'critter' ? 2.5 : 2.35
  let width = height * aspect
  if (width > 5.4) {
    width = 5.4
    height = width / aspect
  }
  if (height > 3.6) {
    height = 3.6
    width = height * aspect
  }
  if (width < 2.6) {
    const scale = 2.6 / width
    width = 2.6
    height *= scale
  }
  return { width, height }
}

export function buildCreature(kind: CreatureKind, texture: THREE.Texture, seed = Math.random(), glow?: string): THREE.Group {
  const { width: imageWidth, height: imageHeight } = imageSize(texture)
  const aspect = imageWidth / Math.max(1, imageHeight)
  const { width, height } = planeSize(kind, aspect)
  const group = new THREE.Group()
  const rig = new THREE.Group()
  rig.name = 'rig'
  group.add(rig)

  const columns = 28
  const rows = 8
  const geometry = new THREE.PlaneGeometry(width, height, columns, rows)
  const base = new Float32Array(geometry.attributes.position.array)
  geometry.userData.base = base
  geometry.userData.halfWidth = width / 2
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
  })
  const sheet = new THREE.Mesh(geometry, material)
  sheet.name = 'sheet'
  rig.add(sheet)
  void glow

  const ground = kind === 'dino' || kind === 'critter'
  const high = kind === 'rocket' || kind === 'ufo' || kind === 'planet'
  const motion = MOTION[kind]
  const anim: CreatureAnim = {
    ...motion,
    phase: seed * Math.PI * 2,
    dir: seed > 0.5 ? 1 : -1,
    baseY: ground ? -1.7 - seed * 0.35 : high ? -0.2 + seed * 3.2 : (seed - 0.5) * 3.6,
  }
  group.userData.anim = anim
  group.userData.texture = texture
  group.userData.pop = 1
  group.userData.arrive = 0
  group.userData.revealAt = performance.now() + 1900
  group.visible = false
  group.position.set(seed > 0.5 ? 8 : -8, anim.baseY, 0)
  return group
}

export function tickCreature(group: THREE.Group, time: number, dt: number) {
  const anim = group.userData.anim as CreatureAnim | undefined
  if (!anim) return
  const dying = Boolean(group.userData.dying)
  let pop = Number(group.userData.pop ?? 1)
  pop = dying ? pop * 0.9 : Math.min(1, pop + dt * 1.6)
  group.userData.pop = pop
  if (dying) {
    group.scale.setScalar(Math.max(0.02, pop))
    return
  }
  const arrive = Number(group.userData.arrive ?? 0)
  if (arrive > 0) {
    group.userData.arrive = arrive - dt
    const left = Math.max(0, Number(group.userData.arrive))
    const scale = 1 + (left / 2) * 1.15
    group.position.set(0, 0.15, 2)
    group.scale.set(anim.dir * scale * pop, scale * pop, scale * pop)
    return
  }
  if (group.position.x > 10.2) anim.dir = -1
  if (group.position.x < -10.2) anim.dir = 1
  group.position.x += anim.dir * anim.speed * dt
  const bob = Math.sin(time * (anim.hop > 0 ? 3.2 : 1.5) + anim.phase)
  if (anim.hop > 0) group.position.y = anim.baseY + Math.abs(bob) * anim.hop
  else group.position.y = anim.baseY + bob * anim.bob
  group.scale.set(anim.dir * pop, pop, pop)

  const sheet = group.getObjectByName('sheet') as THREE.Mesh | null
  const geometry = sheet?.geometry as THREE.PlaneGeometry | undefined
  const position = geometry?.getAttribute('position') as THREE.BufferAttribute | undefined
  const base = geometry?.userData.base as Float32Array | undefined
  const halfWidth = Number(geometry?.userData.halfWidth ?? 1)
  if (!position || !base) return
  for (let i = 0; i < position.count; i += 1) {
    const x = base[i * 3]
    const y = base[i * 3 + 1]
    const tail = 1 - (x / halfWidth + 1) * 0.5
    const wave = Math.sin(time * anim.waveSpeed + anim.phase + x * 1.4) * anim.wave * (0.2 + tail)
    position.setXYZ(i, x, y + wave, base[i * 3 + 2])
  }
  position.needsUpdate = true
}
