import * as THREE from 'three'
import { makeTexture } from './paint'
import { buddyTexture, surpriseFlowerTexture, type BuddyId } from './buddyArt'

export interface ThemeEnv {
  tick: (time: number, dt: number) => void
  textures: THREE.Texture[]
  buddies: THREE.Object3D[]
}

export interface BuddyHit {
  id: string
  name: string
  x: number
  y: number
}

type Move = 'hop' | 'bob' | 'sway' | 'float'
type React = 'jump' | 'wave' | 'snow' | 'hug' | 'bounce' | 'dance' | 'spin' | 'sparkle'

interface BuddySpec {
  id: BuddyId
  name: string
  x: number
  y: number
  size: number
  move: Move
  react: React
  z?: number
}

function canvasTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function particleTexture(kind: 'star' | 'snow' | 'spark' | 'heart'): THREE.CanvasTexture {
  return makeTexture(64, (ctx, s) => {
    if (kind === 'snow') {
      // pale blue halo so the flakes read on light backgrounds too
      for (const [col, w] of [['rgba(120,180,235,0.9)', 11], ['rgba(255,255,255,1)', 5]] as const) {
      ctx.strokeStyle = col
      ctx.lineWidth = w
      ctx.lineCap = 'round'
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2
        ctx.beginPath()
        ctx.moveTo(s / 2, s / 2)
        ctx.lineTo(s / 2 + Math.cos(a) * s * 0.42, s / 2 + Math.sin(a) * s * 0.42)
        ctx.stroke()
      }
      }
      return
    }
    if (kind === 'heart') {
      const x = s / 2
      const y = s * 0.55
      const k = s * 0.36
      ctx.beginPath()
      ctx.moveTo(x, y + k)
      ctx.bezierCurveTo(x - k * 1.5, y + k * 0.1, x - k * 0.9, y - k, x, y - k * 0.3)
      ctx.bezierCurveTo(x + k * 0.9, y - k, x + k * 1.5, y + k * 0.1, x, y + k)
      ctx.closePath()
      ctx.fillStyle = '#ff6f9c'
      ctx.fill()
      ctx.lineWidth = 4
      ctx.strokeStyle = '#c2406c'
      ctx.stroke()
      return
    }
    const g = ctx.createRadialGradient(s / 2, s / 2, 1, s / 2, s / 2, s / 2)
    g.addColorStop(0, 'rgba(255,255,255,1)')
    g.addColorStop(0.35, kind === 'star' ? 'rgba(255,236,150,0.9)' : 'rgba(255,210,240,0.8)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, s, s)
  })
}

interface Particle {
  sprite: THREE.Sprite
  vx: number
  vy: number
  life: number
  max: number
  gravity: number
}

export class Particles {
  list: Particle[] = []
  rainbows: { sprite: THREE.Sprite; life: number }[] = []
  root: THREE.Group
  textures: THREE.Texture[]
  constructor(root: THREE.Group) {
    this.root = root
    this.textures = [particleTexture('star'), particleTexture('snow'), particleTexture('spark'), particleTexture('heart')]
  }
  burst(x: number, y: number, kind: 0 | 1 | 2 | 3, count: number, speed = 1.6) {
    for (let i = 0; i < count; i += 1) {
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: this.textures[kind], transparent: true, depthWrite: false, depthTest: false }),
      )
      const size = kind === 1 ? 0.36 : kind === 3 ? 0.42 : 0.3
      sprite.scale.setScalar(size)
      sprite.position.set(x, y, 2)
      sprite.renderOrder = 20
      this.root.add(sprite)
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.4
      const v = speed * (0.6 + Math.random() * 0.6)
      this.list.push({
        sprite,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v + (kind === 1 ? 0.8 : 0.4),
        life: 0,
        max: 1.1 + Math.random() * 0.5,
        gravity: kind === 1 ? 1.2 : 1.8,
      })
    }
  }
  tick(dt: number) {
    for (let i = this.rainbows.length - 1; i >= 0; i -= 1) {
      const r = this.rainbows[i]
      r.life += dt
      const m = r.sprite.material as THREE.SpriteMaterial
      m.opacity = r.life < 0.3 ? r.life / 0.3 : Math.max(0, 1 - (r.life - 1.6) / 0.9)
      if (r.life >= 2.5) {
        this.root.remove(r.sprite)
        m.dispose()
        this.rainbows.splice(i, 1)
      }
    }
    for (let i = this.list.length - 1; i >= 0; i -= 1) {
      const p = this.list[i]
      p.life += dt
      p.vy -= p.gravity * dt
      p.sprite.position.x += p.vx * dt
      p.sprite.position.y += p.vy * dt
      const k = Math.max(0, 1 - p.life / p.max)
      ;(p.sprite.material as THREE.SpriteMaterial).opacity = k
      if (p.life >= p.max) {
        this.root.remove(p.sprite)
        ;(p.sprite.material as THREE.SpriteMaterial).dispose()
        this.list.splice(i, 1)
      }
    }
  }
}

function makeBuddy(spec: BuddySpec, textures: THREE.Texture[]): THREE.Group {
  const texture = canvasTexture(buddyTexture(spec.id))
  textures.push(texture)
  const group = new THREE.Group()
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(spec.size, spec.size),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, side: THREE.DoubleSide }),
  )
  mesh.name = 'art'
  // feet at the bottom of the art: anchor group at feet
  mesh.position.y = spec.size * 0.46
  group.add(mesh)
  group.position.set(spec.x, spec.y, spec.z ?? 0.6)
  group.userData.buddy = spec.id
  group.userData.name = spec.name
  group.userData.spec = spec
  group.userData.reactStart = -100
  group.userData.phase = Math.random() * Math.PI * 2
  return group
}

function animateBuddy(group: THREE.Group, time: number, particles: Particles) {
  const spec = group.userData.spec as BuddySpec
  const ph = Number(group.userData.phase)
  const art = group.getObjectByName('art') as THREE.Mesh
  let y = 0
  let rot = 0
  let sx = 1
  let sy = 1
  const t = time + ph
  if (spec.move === 'hop') {
    y = Math.abs(Math.sin(t * 2.2)) * spec.size * 0.08
  } else if (spec.move === 'bob') {
    y = Math.sin(t * 1.6) * spec.size * 0.025
    sy = 1 + Math.sin(t * 1.6) * 0.02
  } else if (spec.move === 'sway') {
    rot = Math.sin(t * 1.3) * 0.06
  } else if (spec.move === 'float') {
    y = Math.sin(t * 1.2) * spec.size * 0.05
  }
  const since = time - Number(group.userData.reactStart)
  if (since >= 0 && since < 2) {
    const k = since / 2
    const fade = 1 - k
    switch (spec.react) {
      case 'jump':
        y += Math.abs(Math.sin(since * 6)) * spec.size * 0.35 * fade
        break
      case 'bounce':
        y += Math.abs(Math.sin(since * 7)) * spec.size * 0.4 * fade
        rot += Math.sin(since * 7) * 0.15
        break
      case 'wave':
        rot += Math.sin(since * 9) * 0.16 * fade
        y += Math.abs(Math.sin(since * 4.5)) * spec.size * 0.06
        break
      case 'dance':
        rot += Math.sin(since * 8) * 0.22 * fade
        sx = 1 + Math.sin(since * 8) * 0.08
        break
      case 'spin':
        sx = Math.cos(Math.min(1, since / 1.2) * Math.PI * 2)
        y += Math.sin(Math.min(1, since / 1.2) * Math.PI) * spec.size * 0.25
        break
      case 'hug':
        sx = 1 + Math.sin(since * 5) * 0.1 * fade
        sy = 1 - Math.sin(since * 5) * 0.06 * fade
        rot += Math.sin(since * 3) * 0.08
        break
      case 'snow':
        rot += Math.sin(since * 4) * 0.08
        y += Math.sin(Math.min(1, since / 2) * Math.PI) * spec.size * 0.08
        break
      case 'sparkle':
        sy = 1 + Math.abs(Math.sin(since * 6)) * 0.1 * fade
        break
    }
  }
  art.position.y = spec.size * 0.46 + y
  art.rotation.z = rot
  art.scale.set(sx, sy, 1)
  void particles
}

function rainbowTexture(): THREE.CanvasTexture {
  return makeTexture(256, (ctx, s) => {
    const colors = ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#b197fc']
    ctx.lineWidth = s * 0.045
    colors.forEach((c, i) => {
      ctx.strokeStyle = c
      ctx.beginPath()
      ctx.arc(s / 2, s * 0.92, s * (0.46 - i * 0.05), Math.PI, Math.PI * 2)
      ctx.stroke()
    })
  })
}

let rainbowTex: THREE.CanvasTexture | null = null

export function reactBuddy(group: THREE.Object3D, time: number, particles: Particles) {
  group.userData.reactStart = time
  const spec = group.userData.spec as BuddySpec | undefined
  const p = new THREE.Vector3()
  group.getWorldPosition(p)
  const size = spec?.size ?? 2
  const id = group.userData.buddy
  if (id === 'surpriseflower') particles.burst(p.x, p.y + size * 0.6, 0, 18, 2.2)
  else if (id === 'bramble') particles.burst(p.x + size * 0.25, p.y + size * 0.75, 3, 9, 1.1)
  else if (id === 'flutter') particles.burst(p.x, p.y + size * 0.7, 2, 22, 1.8)
  else if (id === 'luna') {
    if (!rainbowTex) rainbowTex = rainbowTexture()
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: rainbowTex, transparent: true, depthWrite: false, depthTest: false }))
    sprite.scale.set(size * 1.9, size * 1.9, 1)
    sprite.position.set(p.x, p.y + size * 0.75, 0.3)
    sprite.renderOrder = 15
    particles.root.add(sprite)
    particles.rainbows.push({ sprite, life: 0 })
    particles.burst(p.x, p.y + size * 0.9, 0, 10, 1.6)
  } else particles.burst(p.x, p.y + size * 0.7, 2, 10, 1.4)
}

function tree(root: THREE.Group, x: number, z: number, h: number, shade: number) {
  const g = new THREE.Group()
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.06, h * 0.09, h * 0.45, 7), new THREE.MeshLambertMaterial({ color: 0x8a5a34 }))
  trunk.position.y = h * 0.22
  const greens = [0x3f8f3a, 0x4fa347, 0x2f7a34]
  const c1 = new THREE.Mesh(new THREE.SphereGeometry(h * 0.32, 10, 8), new THREE.MeshLambertMaterial({ color: greens[shade % 3] }))
  c1.position.y = h * 0.62
  const c2 = new THREE.Mesh(new THREE.SphereGeometry(h * 0.24, 10, 8), new THREE.MeshLambertMaterial({ color: greens[(shade + 1) % 3] }))
  c2.position.set(h * 0.2, h * 0.5, h * 0.05)
  const c3 = new THREE.Mesh(new THREE.SphereGeometry(h * 0.22, 10, 8), new THREE.MeshLambertMaterial({ color: greens[(shade + 2) % 3] }))
  c3.position.set(-h * 0.18, h * 0.52, h * 0.04)
  g.add(trunk, c1, c2, c3)
  g.position.set(x, -2.6, z)
  root.add(g)
  return g
}

export function buildMeadow(root: THREE.Group): ThemeEnv & { particles: Particles } {
  const textures: THREE.Texture[] = []
  const sky = makeTexture(512, (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, 0, s)
    g.addColorStop(0, '#6fc3f2')
    g.addColorStop(0.55, '#b5e3fa')
    g.addColorStop(1, '#e8f7d8')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, s, s)
    // sun
    const sun = ctx.createRadialGradient(s * 0.8, s * 0.16, 4, s * 0.8, s * 0.16, s * 0.16)
    sun.addColorStop(0, 'rgba(255,250,210,1)')
    sun.addColorStop(0.4, 'rgba(255,240,160,0.7)')
    sun.addColorStop(1, 'rgba(255,240,160,0)')
    ctx.fillStyle = sun
    ctx.fillRect(0, 0, s, s)
    // clouds
    ctx.fillStyle = 'rgba(255,255,255,0.9)'
    for (const [cx, cy, k] of [[0.18, 0.18, 1], [0.48, 0.1, 0.8], [0.62, 0.26, 0.6]] as const) {
      for (const [dx, dy, r] of [[0, 0, 0.05], [0.05, 0.01, 0.04], [-0.05, 0.012, 0.035], [0.02, -0.025, 0.038]] as const) {
        ctx.beginPath()
        ctx.arc(s * (cx + dx * k), s * (cy + dy * k), s * r * k, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    // far hills
    ctx.fillStyle = '#8fcf7a'
    ctx.beginPath()
    ctx.moveTo(0, s * 0.62)
    ctx.quadraticCurveTo(s * 0.2, s * 0.48, s * 0.42, s * 0.6)
    ctx.quadraticCurveTo(s * 0.7, s * 0.46, s, s * 0.6)
    ctx.lineTo(s, s)
    ctx.lineTo(0, s)
    ctx.fill()
    // meadow
    const m = ctx.createLinearGradient(0, s * 0.6, 0, s)
    m.addColorStop(0, '#7cc765')
    m.addColorStop(1, '#4f9d45')
    ctx.fillStyle = m
    ctx.beginPath()
    ctx.moveTo(0, s * 0.66)
    ctx.quadraticCurveTo(s * 0.5, s * 0.6, s, s * 0.66)
    ctx.lineTo(s, s)
    ctx.lineTo(0, s)
    ctx.fill()
    // grass strokes and flowers
    ctx.strokeStyle = 'rgba(40,110,40,0.35)'
    ctx.lineWidth = 2
    for (let i = 0; i < 160; i += 1) {
      const x = (i * 97) % s
      const y = s * 0.68 + ((i * 53) % Math.round(s * 0.31))
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + 3, y - 9)
      ctx.stroke()
    }
    const petals = ['#ff7aa2', '#ffd84d', '#ffffff', '#c79bff']
    for (let i = 0; i < 40; i += 1) {
      const x = (i * 131) % s
      const y = s * 0.72 + ((i * 71) % Math.round(s * 0.26))
      ctx.fillStyle = petals[i % petals.length]
      for (let k = 0; k < 5; k += 1) {
        const a = (k / 5) * Math.PI * 2
        ctx.beginPath()
        ctx.arc(x + Math.cos(a) * 4, y + Math.sin(a) * 4, 3, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.fillStyle = '#ffb703'
      ctx.beginPath()
      ctx.arc(x, y, 2.2, 0, Math.PI * 2)
      ctx.fill()
    }
  })
  textures.push(sky)
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(40, 22), new THREE.MeshBasicMaterial({ map: sky }))
  bg.position.set(0, 0.2, -8)
  root.add(bg)

  const trees: THREE.Object3D[] = []
  const spots: [number, number, number][] = [
    [-11, -5, 3.2], [-8.6, -5.6, 2.6], [-6.4, -5, 3.4], [-4.2, -5.8, 2.4], [-2, -5.2, 3],
    [1.8, -5.6, 2.6], [4, -5, 3.3], [6.3, -5.7, 2.5], [8.6, -5.1, 3.1], [11, -5.6, 2.8],
  ]
  spots.forEach(([x, z, h], i) => trees.push(tree(root, x, z, h, i)))

  const particles = new Particles(root)
  textures.push(...particles.textures)

  const specs: BuddySpec[] = [
    { id: 'pip', name: 'Pip', x: -7.4, y: -3.3, size: 2.3, move: 'hop', react: 'jump', z: 0.2 },
    { id: 'fern', name: 'Fern', x: -4.5, y: -2.8, size: 2.5, move: 'sway', react: 'dance' },
    { id: 'nimbus', name: 'Nimbus', x: -1.5, y: -1.6, size: 2.4, move: 'float', react: 'bounce' },
    { id: 'morel', name: 'Morel', x: 1.5, y: -3.2, size: 2.5, move: 'bob', react: 'bounce' },
    { id: 'pebble', name: 'Pebble', x: 4.5, y: -3.4, size: 2.4, move: 'bob', react: 'dance' },
    { id: 'lumi', name: 'Lumi', x: 7.4, y: -2.2, size: 2.2, move: 'float', react: 'spin' },
  ]
  const buddies: THREE.Object3D[] = []
  for (const spec of specs) {
    const b = makeBuddy(spec, textures)
    root.add(b)
    buddies.push(b)
  }

  // Surprise Flower (interactive)
  const closed = canvasTexture(surpriseFlowerTexture(false))
  const opened = canvasTexture(surpriseFlowerTexture(true))
  textures.push(closed, opened)
  const ball = new THREE.Group()
  const ballMat = new THREE.MeshBasicMaterial({ map: closed, transparent: true, depthWrite: false })
  const ballMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), ballMat)
  ballMesh.position.y = 0.65
  ballMesh.name = 'art'
  ball.add(ballMesh)
  ball.position.set(-6.5, -4.35, 0.9)
  ball.userData.buddy = 'surpriseflower'
  ball.userData.name = 'Surprise Flower'
  ball.userData.reactStart = -100
  ball.userData.phase = 0
  ball.userData.spec = { id: 'pip', name: 'Surprise Flower', x: 0, y: 0, size: 1.3, move: 'bob', react: 'bounce' } satisfies BuddySpec
  root.add(ball)
  buddies.push(ball)

  // wandering butterflies
  const butterTex = makeTexture(64, (ctx, s) => {
    ctx.lineWidth = s * 0.035
    ctx.strokeStyle = '#3a2a4a'
    for (const side of [-1, 1]) {
      for (const [cy, rx, ry, col] of [[0.36, 0.2, 0.17, '#ff9ec4'], [0.64, 0.15, 0.14, '#ffd166']] as const) {
        ctx.fillStyle = col
        ctx.beginPath()
        ctx.ellipse(s * (0.5 + side * 0.2), s * cy, s * rx, s * ry, side * 0.5, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
      }
    }
    ctx.fillStyle = '#3a2a4a'
    ctx.beginPath()
    ctx.ellipse(s * 0.5, s * 0.5, s * 0.045, s * 0.26, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#3a2a4a'
    ctx.lineWidth = s * 0.025
    ctx.beginPath()
    ctx.moveTo(s * 0.5, s * 0.26)
    ctx.quadraticCurveTo(s * 0.42, s * 0.12, s * 0.36, s * 0.1)
    ctx.moveTo(s * 0.5, s * 0.26)
    ctx.quadraticCurveTo(s * 0.58, s * 0.12, s * 0.64, s * 0.1)
    ctx.stroke()
  })
  textures.push(butterTex)
  const flies: THREE.Sprite[] = []
  for (let i = 0; i < 5; i += 1) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: butterTex, transparent: true, depthWrite: false }))
    s.scale.setScalar(0.45)
    root.add(s)
    flies.push(s)
  }

  return {
    textures,
    buddies,
    particles,
    tick: (time, dt) => {
      trees.forEach((t, i) => {
        t.rotation.z = Math.sin(time * 0.5 + i) * 0.012
      })
      for (const b of buddies) {
        animateBuddy(b as THREE.Group, time, particles)
        // gentle wander
        const spec = b.userData.spec as BuddySpec
        if (b.userData.buddy !== 'surpriseflower') {
          b.position.x = spec.x + Math.sin(time * 0.25 + Number(b.userData.phase)) * 0.35
        }
      }
      const open = time - Number(ball.userData.reactStart) < 1.6
      if ((ballMat.map === opened) !== open) {
        ballMat.map = open ? opened : closed
        ballMat.needsUpdate = true
      }
      flies.forEach((f, i) => {
        f.position.set(-8 + ((time * 0.4 + i * 3.7) % 16), 1.6 + Math.sin(time * 1.3 + i) * 0.5 + (i % 2) * 0.6, 0.4)
        f.scale.x = 0.45 * (0.6 + 0.4 * Math.abs(Math.sin(time * 8 + i)))
      })
      particles.tick(dt)
    },
  }
}

export function buildCastle(root: THREE.Group): ThemeEnv & { particles: Particles } {
  const textures: THREE.Texture[] = []
  const sky = makeTexture(1024, (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, 0, s)
    g.addColorStop(0, '#1b1650')
    g.addColorStop(0.4, '#4a3a8c')
    g.addColorStop(0.7, '#b8689a')
    g.addColorStop(1, '#f3a58a')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, s, s)
    // stars
    for (let i = 0; i < 140; i += 1) {
      const x = (i * 173) % s
      const y = ((i * 97) % Math.round(s * 0.55))
      const r = 1 + (i % 3)
      ctx.fillStyle = `rgba(255,255,240,${0.5 + (i % 5) * 0.1})`
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
    }
    // moon
    ctx.fillStyle = '#fff6d8'
    ctx.beginPath()
    ctx.arc(s * 0.14, s * 0.14, s * 0.05, 0, Math.PI * 2)
    ctx.fill()
  })
  textures.push(sky)
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(40, 22), new THREE.MeshBasicMaterial({ map: sky }))
  bg.position.set(0, 0.2, -9)
  root.add(bg)

  // castle (canvas art) behind characters
  const castleTex = makeTexture(1024, (ctx, s) => {
    ctx.clearRect(0, 0, s, s)
    const stone = '#f4e6f7'
    const shade = '#d9c3e6'
    const roof = '#5b6fd6'
    const roofDark = '#4353ad'
    const ink = '#3a2a55'
    const tower = (x: number, w: number, top: number, bottom: number, roofH: number) => {
      ctx.fillStyle = stone
      ctx.strokeStyle = ink
      ctx.lineWidth = 5
      ctx.fillRect(x, top, w, bottom - top)
      ctx.strokeRect(x, top, w, bottom - top)
      ctx.fillStyle = shade
      ctx.fillRect(x + w * 0.7, top, w * 0.3, bottom - top)
      ctx.fillStyle = roof
      ctx.beginPath()
      ctx.moveTo(x - w * 0.15, top)
      ctx.lineTo(x + w / 2, top - roofH)
      ctx.lineTo(x + w * 1.15, top)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = roofDark
      ctx.beginPath()
      ctx.moveTo(x + w / 2, top - roofH)
      ctx.lineTo(x + w * 1.15, top)
      ctx.lineTo(x + w * 0.7, top)
      ctx.closePath()
      ctx.fill()
      // flag
      ctx.strokeStyle = '#f7d774'
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.moveTo(x + w / 2, top - roofH)
      ctx.lineTo(x + w / 2, top - roofH - 40)
      ctx.stroke()
      ctx.fillStyle = '#ff6f91'
      ctx.beginPath()
      ctx.moveTo(x + w / 2, top - roofH - 40)
      ctx.lineTo(x + w / 2 + 36, top - roofH - 28)
      ctx.lineTo(x + w / 2, top - roofH - 16)
      ctx.closePath()
      ctx.fill()
      // windows
      ctx.fillStyle = '#ffe48a'
      for (let y = top + 30; y < bottom - 40; y += 70) {
        ctx.beginPath()
        ctx.moveTo(x + w * 0.35, y + 26)
        ctx.lineTo(x + w * 0.35, y + 10)
        ctx.arc(x + w * 0.5, y + 10, w * 0.15, Math.PI, 0)
        ctx.lineTo(x + w * 0.65, y + 26)
        ctx.closePath()
        ctx.fill()
      }
    }
    const bottom = s * 0.98
    // main hall
    ctx.fillStyle = stone
    ctx.strokeStyle = ink
    ctx.lineWidth = 5
    ctx.fillRect(s * 0.3, s * 0.52, s * 0.4, bottom - s * 0.52)
    ctx.strokeRect(s * 0.3, s * 0.52, s * 0.4, bottom - s * 0.52)
    tower(s * 0.2, s * 0.1, s * 0.42, bottom, s * 0.16)
    tower(s * 0.7, s * 0.1, s * 0.42, bottom, s * 0.16)
    tower(s * 0.08, s * 0.08, s * 0.55, bottom, s * 0.12)
    tower(s * 0.84, s * 0.08, s * 0.55, bottom, s * 0.12)
    tower(s * 0.43, s * 0.14, s * 0.26, s * 0.56, s * 0.18)
    // gate
    ctx.fillStyle = '#7a4a8c'
    ctx.beginPath()
    ctx.moveTo(s * 0.44, bottom)
    ctx.lineTo(s * 0.44, s * 0.8)
    ctx.arc(s * 0.5, s * 0.8, s * 0.06, Math.PI, 0)
    ctx.lineTo(s * 0.56, bottom)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    // windows on hall
    ctx.fillStyle = '#ffe48a'
    for (const x of [0.35, 0.62]) {
      ctx.beginPath()
      ctx.moveTo(s * x, s * 0.68)
      ctx.lineTo(s * x, s * 0.64)
      ctx.arc(s * (x + 0.015), s * 0.64, s * 0.015, Math.PI, 0)
      ctx.lineTo(s * (x + 0.03), s * 0.68)
      ctx.closePath()
      ctx.fill()
    }
  })
  textures.push(castleTex)
  const castle = new THREE.Mesh(
    new THREE.PlaneGeometry(13, 13),
    new THREE.MeshBasicMaterial({ map: castleTex, transparent: true, depthWrite: false }),
  )
  castle.position.set(0, 1.6, -5)
  root.add(castle)

  // ground
  const groundTex = makeTexture(512, (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, 0, s)
    g.addColorStop(0, '#6f5aa8')
    g.addColorStop(1, '#3d2f6b')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, s, s)
    ctx.fillStyle = 'rgba(255,220,255,0.12)'
    for (let i = 0; i < 60; i += 1) {
      ctx.beginPath()
      ctx.ellipse((i * 83) % s, (i * 47) % s, 12, 4, 0, 0, Math.PI * 2)
      ctx.fill()
    }
  })
  textures.push(groundTex)
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 12), new THREE.MeshBasicMaterial({ map: groundTex }))
  ground.rotation.x = -Math.PI / 2
  ground.position.set(0, -3.2, 0)
  root.add(ground)

  const particles = new Particles(root)
  textures.push(...particles.textures)

  // fireworks
  const fireworks: { next: number } = { next: 1.5 }

  const specs: BuddySpec[] = [
    { id: 'bramble', name: 'Bramble', x: -7.6, y: -3.3, size: 2.4, move: 'bob', react: 'bounce' },
    { id: 'flutter', name: 'Flutter', x: -4.8, y: -2.6, size: 2.5, move: 'float', react: 'sparkle' },
    { id: 'pippin', name: 'Pippin', x: -2.2, y: -3.2, size: 2.9, move: 'hop', react: 'jump' },
    { id: 'luna', name: 'Luna', x: 0.8, y: -3.3, size: 2.9, move: 'bob', react: 'dance' },
    { id: 'orin', name: 'Orin', x: 3.8, y: -2.6, size: 2.5, move: 'float', react: 'wave' },
    { id: 'rosalind', name: 'Rosalind', x: 6.8, y: -3.2, size: 3.0, move: 'sway', react: 'spin' },
  ]
  const buddies: THREE.Object3D[] = []
  for (const spec of specs) {
    const b = makeBuddy(spec, textures)
    root.add(b)
    buddies.push(b)
  }

  // twinkling sparkles floating around
  const sparkles: THREE.Sprite[] = []
  for (let i = 0; i < 26; i += 1) {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: particles.textures[0], transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
    )
    s.scale.setScalar(0.18 + (i % 3) * 0.08)
    s.position.set(-10 + ((i * 2.3) % 20), -1 + ((i * 1.7) % 6), -2)
    s.userData.seed = i
    root.add(s)
    sparkles.push(s)
  }

  return {
    textures,
    buddies,
    particles,
    tick: (time, dt) => {
      for (const b of buddies) animateBuddy(b as THREE.Group, time, particles)
      for (const s of sparkles) {
        const seed = Number(s.userData.seed)
        ;(s.material as THREE.SpriteMaterial).opacity = 0.35 + 0.65 * Math.abs(Math.sin(time * 1.4 + seed))
        s.position.y += Math.sin(time * 0.6 + seed) * 0.002
      }
      if (time > fireworks.next) {
        fireworks.next = time + 2.2 + Math.random() * 1.6
        const x = -8 + Math.random() * 16
        const y = 2.2 + Math.random() * 2.4
        particles.burst(x, y, 0, 26, 2.4)
      }
      particles.tick(dt)
    },
  }
}
