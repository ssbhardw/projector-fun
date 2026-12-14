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

const GROUND_KINDS = new Set<CreatureKind>(['pikachu', 'pokeball', 'charmander', 'squirtle', 'mickey', 'olaf'])

const MOTION: Record<CreatureKind, Omit<CreatureAnim, 'phase' | 'baseY' | 'dir'>> = {
  fish: { kind: 'fish', speed: 1.35, wave: 0.22, waveSpeed: 7.2, bob: 0.32, hop: 0 },
  shark: { kind: 'shark', speed: 1.9, wave: 0.28, waveSpeed: 8.4, bob: 0.22, hop: 0 },
  turtle: { kind: 'turtle', speed: 0.62, wave: 0.07, waveSpeed: 3.1, bob: 0.16, hop: 0 },
  rocket: { kind: 'rocket', speed: 2.25, wave: 0.03, waveSpeed: 4, bob: 0.42, hop: 0 },
  ufo: { kind: 'ufo', speed: 1.25, wave: 0.04, waveSpeed: 3.4, bob: 0.55, hop: 0 },
  planet: { kind: 'planet', speed: 0.38, wave: 0, waveSpeed: 1, bob: 0.18, hop: 0 },
  dino: { kind: 'dino', speed: 0.82, wave: 0.05, waveSpeed: 5, bob: 0, hop: 0.32 },
  critter: { kind: 'critter', speed: 1.05, wave: 0.07, waveSpeed: 6, bob: 0, hop: 0.42 },
  pikachu: { kind: 'pikachu', speed: 1.15, wave: 0.05, waveSpeed: 6, bob: 0, hop: 0.4 },
  pokeball: { kind: 'pokeball', speed: 0.9, wave: 0.04, waveSpeed: 4, bob: 0, hop: 0.5 },
  charmander: { kind: 'charmander', speed: 1.0, wave: 0.06, waveSpeed: 5.5, bob: 0, hop: 0.34 },
  squirtle: { kind: 'squirtle', speed: 0.85, wave: 0.05, waveSpeed: 5, bob: 0, hop: 0.3 },
  mickey: { kind: 'mickey', speed: 1.0, wave: 0.04, waveSpeed: 5, bob: 0, hop: 0.36 },
  olaf: { kind: 'olaf', speed: 0.8, wave: 0.04, waveSpeed: 4.5, bob: 0, hop: 0.3 },
  castle: { kind: 'castle', speed: 0.6, wave: 0.02, waveSpeed: 3, bob: 0.3, hop: 0 },
  crown: { kind: 'crown', speed: 0.7, wave: 0.02, waveSpeed: 3, bob: 0.35, hop: 0 },
}


/* ---------- Lifelike, non-destructive effects over the kid's drawing ----------
   The drawing itself is never recoloured: the sheet keeps the original texture.
   We only add a soft drop shadow behind it, a faint light sheen in front of it
   (masked by the drawing's own alpha), and little bubbles for swimmers. */

function sourceCanvas(texture: THREE.Texture): HTMLCanvasElement | null {
  const image = texture.image as (CanvasImageSource & { width?: number; height?: number }) | undefined
  if (!image || !image.width || !image.height) return null
  const canvas = document.createElement('canvas')
  canvas.width = image.width
  canvas.height = image.height
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  ctx.drawImage(image, 0, 0)
  return canvas
}

function makeShadowTexture(source: HTMLCanvasElement): THREE.CanvasTexture {
  const pad = Math.round(Math.max(source.width, source.height) * 0.08)
  const canvas = document.createElement('canvas')
  canvas.width = source.width + pad * 2
  canvas.height = source.height + pad * 2
  const ctx = canvas.getContext('2d')!
  // Blur the drawing's silhouette into a soft dark shape (the drawing itself is pushed off-canvas).
  ctx.shadowColor = 'rgba(4, 22, 40, 0.9)'
  ctx.shadowBlur = pad * 0.7
  ctx.drawImage(source, pad - canvas.width * 2, pad)
  ctx.shadowBlur = 0
  ctx.globalCompositeOperation = 'destination-out'
  ctx.drawImage(source, pad - canvas.width * 2, pad)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function makeSheenTexture(source: HTMLCanvasElement): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = source.width
  canvas.height = source.height
  const ctx = canvas.getContext('2d')!
  const gradient = ctx.createLinearGradient(0, 0, source.width * 0.35, source.height)
  gradient.addColorStop(0, 'rgba(255,255,255,0.95)')
  gradient.addColorStop(0.38, 'rgba(255,255,255,0.25)')
  gradient.addColorStop(0.6, 'rgba(255,255,255,0)')
  gradient.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  // Keep the sheen only where the drawing is.
  ctx.globalCompositeOperation = 'destination-in'
  ctx.drawImage(source, 0, 0)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

let bubbleTexture: THREE.CanvasTexture | null = null
function getBubbleTexture(): THREE.CanvasTexture {
  if (bubbleTexture) return bubbleTexture
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'
  ctx.lineWidth = 3
  ctx.fillStyle = 'rgba(210,245,255,0.28)'
  ctx.beginPath()
  ctx.arc(size / 2, size / 2, size * 0.4, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = 'rgba(255,255,255,0.95)'
  ctx.beginPath()
  ctx.arc(size * 0.38, size * 0.36, size * 0.09, 0, Math.PI * 2)
  ctx.fill()
  bubbleTexture = new THREE.CanvasTexture(canvas)
  bubbleTexture.colorSpace = THREE.SRGBColorSpace
  return bubbleTexture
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

  const source = sourceCanvas(texture)
  const extras: THREE.Texture[] = []
  if (source) {
    const shadowTex = makeShadowTexture(source)
    extras.push(shadowTex)
    const padScale = shadowTex.image.width / source.width
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(width * padScale, height * (shadowTex.image.height / source.height)),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.34, depthWrite: false }),
    )
    shadow.name = 'shadow'
    shadow.position.set(width * 0.025, -height * 0.05, -0.06)
    rig.add(shadow)

    const sheenTex = makeSheenTexture(source)
    extras.push(sheenTex)
    const sheen = new THREE.Mesh(
      geometry,
      new THREE.MeshBasicMaterial({ map: sheenTex, transparent: true, opacity: 0.2, depthWrite: false }),
    )
    sheen.name = 'sheen'
    sheen.position.z = 0.01
    rig.add(sheen)
  }
  group.userData.extraTextures = extras

  const swimmer = kind === 'fish' || kind === 'shark' || kind === 'turtle'
  if (swimmer) {
    const bubbles = new THREE.Group()
    bubbles.name = 'bubbles'
    const count = 4
    for (let i = 0; i < count; i += 1) {
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: getBubbleTexture(), transparent: true, depthWrite: false, opacity: 0.8 }),
      )
      const size = height * (0.07 + (i % 3) * 0.025)
      sprite.scale.set(size, size, 1)
      sprite.userData.offset = i / count
      bubbles.add(sprite)
    }
    bubbles.position.z = 0.03
    rig.add(bubbles)
    group.userData.bubbleSpan = height
    group.userData.bubbleMouth = width * 0.42
  }

  const ground = kind === 'dino' || kind === 'critter' || GROUND_KINDS.has(kind)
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
  // Tap reaction: a happy dance (bounce + wiggle) for a couple of seconds.
  const danceUntil = Number(group.userData.danceUntil || 0)
  const dancing = danceUntil > time
  let danceScale = 1
  if (dancing) {
    const t = time - Number(group.userData.danceStart || 0)
    group.position.y += Math.abs(Math.sin(t * 7)) * 0.55
    group.rotation.z = Math.sin(t * 9) * 0.22
    danceScale = 1 + Math.abs(Math.sin(t * 7)) * 0.12
  } else if (group.rotation.z !== 0) {
    group.rotation.z = 0
  }
  group.scale.set(anim.dir * pop * danceScale, pop * danceScale, pop * danceScale)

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

  // Soft idle sway of the whole drawing (gentle body wiggle), on top of the wave.
  const rig = group.getObjectByName('rig')
  if (rig) {
    const sway = anim.kind === 'planet' ? 0.015 : 0.045
    rig.rotation.z = Math.sin(time * (anim.waveSpeed * 0.45) + anim.phase) * sway + (dancing ? Math.sin((time - Number(group.userData.danceStart || 0)) * 9) * 0.12 : 0)
  }

  const bubbles = group.getObjectByName('bubbles')
  if (bubbles) {
    const span = Number(group.userData.bubbleSpan || 2)
    const mouth = Number(group.userData.bubbleMouth || 1)
    bubbles.children.forEach((sprite, i) => {
      const t = (time * 0.28 + Number(sprite.userData.offset || 0) + anim.phase) % 1
      sprite.position.set(mouth + Math.sin(t * 9 + i) * span * 0.05 + t * span * 0.08, -span * 0.05 + t * span * 0.75, 0)
      const grow = 0.6 + t * 0.6
      const base = span * (0.07 + (i % 3) * 0.025)
      sprite.scale.set(base * grow, base * grow, 1)
      ;(sprite as THREE.Sprite).material.opacity = 0.85 * Math.sin(Math.PI * Math.min(1, t * 1.05))
    })
  }
}

