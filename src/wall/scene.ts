import * as THREE from 'three'
import type { Creature, WorldId } from '../shared/types'
import { buildCreature, tickCreature } from './creatures'
import { disposeObject, makeTexture, textureFromURL } from './paint'
import { buildDisney, buildPokemon, reactBuddy, type ThemeEnv, type Particles } from './themeWorlds'

interface Env {
  tick: (time: number, dt: number) => void
  textures: THREE.Texture[]
}

export interface WorldApi {
  setWorld: (world: WorldId) => void
  syncCreatures: (creatures: Creature[]) => void
  tick: (dt: number) => void
  resize: () => void
  dispose: () => void
  /** Returns the tapped creature's id and screen spot, or null. Starts its dance. */
  tapAt: (clientX: number, clientY: number, time?: number) => { id: string; x: number; y: number } | null
  /** Screen positions of visible creatures (for tests). */
  creatureSpots: () => Array<{ id: string; x: number; y: number }>
  /** Screen positions of tappable world buddies (Pokemon / Disney characters), for tests. */
  buddySpots: () => Array<{ id: string; name: string; x: number; y: number }>
}

export function createWorld(host: HTMLElement): WorldApi {
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 80)
  camera.position.set(0, 0.15, 15)
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5)
  const renderer = new THREE.WebGLRenderer({
    antialias: pixelRatio <= 1.1,
    alpha: false,
    powerPreference: 'high-performance',
    stencil: false,
    preserveDrawingBuffer: import.meta.env.DEV,
  })
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.setPixelRatio(pixelRatio)
  renderer.domElement.dataset.testid = 'world-canvas'
  renderer.domElement.style.width = '100%'
  renderer.domElement.style.height = '100%'
  host.appendChild(renderer.domElement)

  scene.add(new THREE.AmbientLight(0xffffff, 0.78))
  const hemi = new THREE.HemisphereLight(0xd5f6ff, 0x1a3c4a, 0.65)
  const sun = new THREE.DirectionalLight(0xfff6e4, 0.9)
  sun.position.set(4, 8, 6)
  scene.add(hemi, sun)

  const envRoot = new THREE.Group()
  const kidRoot = new THREE.Group()
  scene.add(envRoot, kidRoot)

  const kids = new Map<string, THREE.Group>()
  const pending = new Set<string>()
  let wanted = new Set<string>()
  let env: Env | null = null
  let current: WorldId | null = null
  let time = 0

  const resize = () => {
    const width = Math.max(1, host.clientWidth)
    const height = Math.max(1, host.clientHeight)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    renderer.setSize(width, height, false)
  }
  const observer = new ResizeObserver(() => resize())
  observer.observe(host)
  resize()

  function clearEnv() {
    if (!env) {
      envRoot.clear()
      return
    }
    disposeObject(envRoot)
    envRoot.clear()
    for (const texture of env.textures) texture.dispose()
    env = null
  }

  function setWorld(world: WorldId) {
    if (current === world && env) return
    current = world
    clearEnv()
    if (world === 'space') {
      scene.background = new THREE.Color(0x070014)
      scene.fog = new THREE.Fog(0x070014, 18, 42)
      hemi.color.set(0xb79cff)
      hemi.groundColor.set(0x1a0838)
      env = buildSpace(envRoot)
    } else if (world === 'jungle') {
      scene.background = new THREE.Color(0x1f8a45)
      scene.fog = new THREE.Fog(0x1f8a45, 16, 36)
      hemi.color.set(0xd8ffb0)
      hemi.groundColor.set(0x2f6b22)
      env = buildJungle(envRoot)
    } else if (world === 'pokemon') {
      scene.background = new THREE.Color(0x9fd8f5)
      scene.fog = null
      hemi.color.set(0xffffff)
      hemi.groundColor.set(0x6aa84f)
      env = buildPokemon(envRoot)
    } else if (world === 'disney') {
      scene.background = new THREE.Color(0x2a2266)
      scene.fog = null
      hemi.color.set(0xe0d4ff)
      hemi.groundColor.set(0x4a3a8c)
      env = buildDisney(envRoot)
    } else {
      scene.background = new THREE.Color(0x0478b8)
      scene.fog = new THREE.Fog(0x0478b8, 16, 36)
      hemi.color.set(0xc8f6ff)
      hemi.groundColor.set(0x0b6e8a)
      env = buildOcean(envRoot)
    }
  }

  function syncCreatures(list: Creature[]) {
    wanted = new Set(list.map((creature) => creature.id))
    for (const [id, group] of kids) {
      if (!wanted.has(id)) group.userData.dying = true
    }
    for (const creature of list) {
      if (kids.has(creature.id) || pending.has(creature.id)) continue
      pending.add(creature.id)
      void textureFromURL(creature.image)
        .then((texture) => {
          pending.delete(creature.id)
          if (!wanted.has(creature.id)) {
            texture.dispose()
            return
          }
          const group = buildCreature(creature.kind, texture, Math.random(), creature.color)
          group.userData.cid = creature.id
          kidRoot.add(group)
          kids.set(creature.id, group)
        })
        .catch(() => {
          pending.delete(creature.id)
        })
    }
  }

  function tick(dt: number) {
    time += dt
    camera.position.x = Math.sin(time * 0.05) * 0.12
    camera.lookAt(0, -0.35, 0)
    env?.tick(time, dt)
    const gone: string[] = []
    const visit = (root: THREE.Object3D) => {
      root.traverse((object) => {
        if (!(object instanceof THREE.Group) || !object.userData.anim) return
        const revealAt = Number(object.userData.revealAt || 0)
        if (revealAt && performance.now() < revealAt) object.visible = false
        else if (revealAt) {
          object.visible = true
          object.userData.revealAt = 0
        }
        tickCreature(object, time, dt)
        if (object.userData.dying && Number(object.userData.pop) < 0.06 && typeof object.userData.cid === 'string') {
          gone.push(object.userData.cid)
        }
      })
    }
    visit(kidRoot)
    visit(envRoot)
    for (const id of gone) {
      const group = kids.get(id)
      if (!group) continue
      const texture = group.userData.texture as THREE.Texture | undefined
      texture?.dispose()
      for (const extra of (group.userData.extraTextures as THREE.Texture[] | undefined) ?? []) extra.dispose()
      kidRoot.remove(group)
      disposeObject(group)
      kids.delete(id)
    }
    renderer.render(scene, camera)
  }

  function dispose() {
    observer.disconnect()
    for (const group of kids.values()) {
      const texture = group.userData.texture as THREE.Texture | undefined
      texture?.dispose()
      disposeObject(group)
    }
    kids.clear()
    clearEnv()
    renderer.dispose()
    renderer.domElement.remove()
  }

  const raycaster = new THREE.Raycaster()
  const project = (group: THREE.Object3D) => {
    const v = new THREE.Vector3()
    group.getWorldPosition(v)
    v.project(camera)
    const rect = renderer.domElement.getBoundingClientRect()
    return { x: rect.left + ((v.x + 1) / 2) * rect.width, y: rect.top + ((1 - v.y) / 2) * rect.height }
  }
  const visibleKids = () => [...kids.values()].filter((g) => g.visible && !g.userData.dying)
  function creatureSpots() {
    return visibleKids().map((g) => ({ id: String(g.userData.cid), ...project(g) }))
  }
  function tapAt(clientX: number, clientY: number) {
    const rect = renderer.domElement.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return null
    const ndc = new THREE.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1)
    raycaster.setFromCamera(ndc, camera)
    const hits = raycaster.intersectObjects(visibleKids(), true)
    let group: THREE.Object3D | null = hits.length ? hits[0].object : null
    while (group && typeof group.userData.cid !== 'string') group = group.parent
    if (!group) {
      // Generous hit area for little fingers: nearest creature within ~1.2 world units on screen.
      let best: { g: THREE.Group; d: number } | null = null
      for (const g of visibleKids()) {
        const p = project(g)
        const d = Math.hypot(p.x - clientX, p.y - clientY)
        if (d < Math.min(rect.width, rect.height) * 0.12 && (!best || d < best.d)) best = { g, d }
      }
      group = best?.g ?? null
    }
    const theme = env as (Env & Partial<ThemeEnv> & { particles?: Particles }) | null
    const buddies = theme?.buddies ?? []
    if (buddies.length) {
      const buddyHits = raycaster.intersectObjects(buddies, true)
      let buddy: THREE.Object3D | null = buddyHits.length ? buddyHits[0].object : null
      while (buddy && typeof buddy.userData.buddy !== 'string') buddy = buddy.parent
      if (!buddy) {
        let best: { b: THREE.Object3D; d: number } | null = null
        for (const b of buddies) {
          const p = project(b)
          const d = Math.hypot(p.x - clientX, p.y - clientY)
          if (d < Math.min(rect.width, rect.height) * 0.09 && (!best || d < best.d)) best = { b, d }
        }
        buddy = best?.b ?? null
      }
      // Prefer a buddy only when the tap lands on it directly, or when no kid drawing was hit.
      if (buddy && (buddyHits.length || !group)) {
        if (theme?.particles) reactBuddy(buddy, time, theme.particles)
        return { id: 'buddy:' + String(buddy.userData.buddy), ...project(buddy) }
      }
    }
    if (!group) return null
    group.userData.danceStart = time
    group.userData.danceUntil = time + 2.2
    return { id: String(group.userData.cid), ...project(group as THREE.Group) }
  }

  function buddySpots() {
    const theme = env as (Env & Partial<ThemeEnv>) | null
    return (theme?.buddies ?? []).map((b) => ({ id: String(b.userData.buddy), name: String(b.userData.name), ...project(b) }))
  }

  setWorld('ocean')
  return { setWorld, syncCreatures, tick, resize, dispose, tapAt, creatureSpots, buddySpots }
}

function lambert(color: number) {
  return new THREE.MeshLambertMaterial({ color, flatShading: true })
}

function buildOcean(root: THREE.Group): Env {
  const textures: THREE.Texture[] = []
  const backdrop = makeTexture(512, (ctx, size) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, size)
    gradient.addColorStop(0, '#033a78')
    gradient.addColorStop(0.45, '#0490c4')
    gradient.addColorStop(1, '#06607a')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, size, size)
    ctx.fillStyle = 'rgba(210, 255, 255, 0.09)'
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath()
      ctx.moveTo(size * (0.12 + i * 0.16), 0)
      ctx.lineTo(size * (0.18 + i * 0.16), 0)
      ctx.lineTo(size * (0.3 + i * 0.12), size)
      ctx.lineTo(size * (0.16 + i * 0.12), size)
      ctx.fill()
    }
  })
  const sand = makeTexture(512, (ctx, size) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, size)
    gradient.addColorStop(0, '#f0d39a')
    gradient.addColorStop(1, '#c9864c')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, size, size)
    ctx.fillStyle = 'rgba(255,255,255,0.18)'
    for (let i = 0; i < 70; i += 1) {
      ctx.beginPath()
      ctx.ellipse((i * 61) % size, (i * 37) % size, 10, 5, i, 0, Math.PI * 2)
      ctx.fill()
    }
  })
  const shaftTex = makeTexture(512, (ctx, size) => {
    const gradient = ctx.createLinearGradient(size / 2, 0, size / 2, size)
    gradient.addColorStop(0, 'rgba(255,255,255,0)')
    gradient.addColorStop(0.25, 'rgba(230,255,255,0.55)')
    gradient.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, size, size)
  })
  const bubbleTex = makeTexture(512, (ctx, size) => {
    const gradient = ctx.createRadialGradient(size * 0.4, size * 0.35, size * 0.05, size / 2, size / 2, size * 0.48)
    gradient.addColorStop(0, 'rgba(255,255,255,0.85)')
    gradient.addColorStop(0.45, 'rgba(180,240,255,0.28)')
    gradient.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, size, size)
  })
  textures.push(backdrop, sand, shaftTex, bubbleTex)

  const bg = new THREE.Mesh(new THREE.PlaneGeometry(36, 20), new THREE.MeshBasicMaterial({ map: backdrop }))
  bg.position.set(0, 0, -7)
  root.add(bg)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 16), lambert(0xffffff))
  ;(floor.material as THREE.MeshLambertMaterial).map = sand
  floor.rotation.x = -Math.PI / 2
  floor.position.y = -3.45
  root.add(floor)

  const shaftMat = new THREE.MeshBasicMaterial({
    map: shaftTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.35,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  })
  const shafts: THREE.Object3D[] = []
  for (let i = 0; i < 5; i += 1) {
    const shaft = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 12), shaftMat)
    shaft.position.set(-8 + i * 3.6, 1.5, -2.5)
    shaft.rotation.z = -0.18
    root.add(shaft)
    shafts.push(shaft)
  }

  const coralColors = [0xff6b6b, 0xff8fab, 0xffd166, 0xc084fc, 0xff9f1c]
  coralColors.forEach((color, index) => {
    const mat = lambert(color)
    const x = -8 + index * 3.7
    for (let i = 0; i < 4; i += 1) {
      const height = 0.45 + (i % 3) * 0.38
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.16 + (i % 2) * 0.08, height, 6), mat)
      cone.position.set(x + (i - 1.5) * 0.2, -3.45 + height / 2, -1.2 - (i % 3) * 0.45)
      root.add(cone)
    }
  })

  const weeds: THREE.Object3D[] = []
  for (let i = 0; i < 9; i += 1) {
    const weed = new THREE.Group()
    const material = new THREE.MeshLambertMaterial({
      color: i % 2 ? 0x2d6a4f : 0x52b788,
      side: THREE.DoubleSide,
      flatShading: true,
    })
    const height = 1.35 + (i % 3) * 0.35
    const front = new THREE.Mesh(new THREE.PlaneGeometry(0.5, height), material)
    const side = new THREE.Mesh(new THREE.PlaneGeometry(0.36, height * 0.92), material)
    side.rotation.y = Math.PI / 2
    weed.add(front, side)
    weed.position.set(-7.2 + i * 1.7, -3.45 + height / 2, -0.4 - (i % 2) * 0.6)
    root.add(weed)
    weeds.push(weed)
  }

  const bubbles: { sprite: THREE.Sprite; speed: number; x: number }[] = []
  const bubbleMat = new THREE.SpriteMaterial({ map: bubbleTex, transparent: true, depthWrite: false, opacity: 0.85 })
  for (let i = 0; i < 16; i += 1) {
    const sprite = new THREE.Sprite(bubbleMat)
    const scale = 0.16 + (i % 4) * 0.06
    sprite.scale.setScalar(scale)
    sprite.position.set(-8 + (i * 1.15) % 16, -2 + (i % 5), -1 + (i % 3) * 0.4)
    root.add(sprite)
    bubbles.push({ sprite, speed: 0.35 + (i % 5) * 0.12, x: sprite.position.x })
  }

  return {
    textures,
    tick: (time) => {
      shafts.forEach((shaft, index) => {
        shaft.rotation.z = -0.18 + Math.sin(time * 0.4 + index) * 0.05
      })
      weeds.forEach((weed, index) => {
        weed.rotation.z = Math.sin(time * 0.8 + index) * 0.12
      })
      for (const bubble of bubbles) {
        bubble.sprite.position.y += bubble.speed * 0.016
        bubble.sprite.position.x = bubble.x + Math.sin(time + bubble.x) * 0.18
        if (bubble.sprite.position.y > 5) bubble.sprite.position.y = -3
      }
    },
  }
}

function buildSpace(root: THREE.Group): Env {
  const textures: THREE.Texture[] = []
  const nebula = makeTexture(512, (ctx, size) => {
    ctx.fillStyle = '#100818'
    ctx.fillRect(0, 0, size, size)
    const clouds: Array<[number, number, string]> = [
      [0.3, 0.45, 'rgba(176, 92, 255, 0.45)'],
      [0.68, 0.4, 'rgba(255, 92, 138, 0.32)'],
      [0.5, 0.7, 'rgba(80, 180, 255, 0.25)'],
    ]
    for (const [x, y, color] of clouds) {
      const gradient = ctx.createRadialGradient(size * x, size * y, 10, size * x, size * y, size * 0.38)
      gradient.addColorStop(0, color)
      gradient.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, size, size)
    }
    ctx.fillStyle = 'rgba(255,255,255,0.85)'
    for (let i = 0; i < 80; i += 1) {
      const x = (i * 73) % size
      const y = (i * 41) % size
      ctx.fillRect(x, y, i % 6 === 0 ? 2 : 1, i % 6 === 0 ? 2 : 1)
    }
  })
  textures.push(nebula)
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(38, 22), new THREE.MeshBasicMaterial({ map: nebula }))
  bg.position.set(0, 0, -8)
  root.add(bg)

  const starPositions: number[] = []
  for (let i = 0; i < 420; i += 1) {
    starPositions.push((Math.random() - 0.5) * 40, (Math.random() - 0.5) * 22, -6 + Math.random() * 8)
  }
  const stars = new THREE.BufferGeometry()
  stars.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3))
  root.add(new THREE.Points(stars, new THREE.PointsMaterial({ color: 0xfff8ef, size: 0.06, sizeAttenuation: true })))

  const planetTextures = [
    paintPlanetTexture('#45d6c8', '#f2c14e'),
    paintPlanetTexture('#b388ff', '#ff8fab'),
    paintPlanetTexture('#ffd166', '#fff6de'),
  ]
  textures.push(...planetTextures)
  const specs = [
    { map: planetTextures[0], r: 1.7, x: -6.2, y: 0.8, z: -3.2, ring: true },
    { map: planetTextures[1], r: 1.05, x: 6.4, y: -1.2, z: -2.4, ring: false },
    { map: planetTextures[2], r: 0.55, x: 2.4, y: 2.5, z: -4.2, ring: false },
  ]
  const spinMeshes: THREE.Object3D[] = []
  for (const spec of specs) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(spec.r, 16, 12),
      new THREE.MeshLambertMaterial({ map: spec.map, flatShading: true }),
    )
    mesh.position.set(spec.x, spec.y, spec.z)
    root.add(mesh)
    spinMeshes.push(mesh)
    if (spec.ring) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(spec.r * 1.55, spec.r * 0.06, 6, 28), lambert(0xffe08a))
      ring.position.copy(mesh.position)
      ring.rotation.x = Math.PI / 2.4
      root.add(ring)
    }
  }

  for (let i = 0; i < 7; i += 1) {
    const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18 + (i % 3) * 0.08, 0), lambert(i % 2 ? 0x8d99ae : 0xadb5bd))
    rock.position.set(-4 + i * 1.3, -2.2 + (i % 3) * 0.4, -1.5)
    root.add(rock)
    spinMeshes.push(rock)
  }

  return {
    textures,
    tick: (time, dt) => {
      spinMeshes.forEach((mesh, index) => {
        mesh.rotation.y += dt * (0.15 + index * 0.02)
      })
      void time
    },
  }
}

function paintPlanetTexture(a: string, b: string) {
  return makeTexture(512, (ctx, size) => {
    const gradient = ctx.createLinearGradient(0, 0, size, size)
    gradient.addColorStop(0, a)
    gradient.addColorStop(1, b)
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, size, size)
    ctx.fillStyle = 'rgba(255,255,255,0.18)'
    for (let i = 0; i < 8; i += 1) {
      ctx.beginPath()
      ctx.arc((i * 90) % size, 40 + i * 48, 18 + (i % 4) * 8, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.fillStyle = 'rgba(0,0,0,0.08)'
    for (let y = 40; y < size; y += 70) {
      ctx.fillRect(0, y, size, 16)
    }
  })
}

function buildJungle(root: THREE.Group): Env {
  const textures: THREE.Texture[] = []
  const sky = makeTexture(512, (ctx, size) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, size)
    gradient.addColorStop(0, '#b6f25c')
    gradient.addColorStop(0.42, '#3ecf5a')
    gradient.addColorStop(1, '#167a32')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, size, size)
    ctx.fillStyle = 'rgba(255, 236, 170, 0.85)'
    ctx.beginPath()
    ctx.arc(size * 0.78, size * 0.22, size * 0.08, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = 'rgba(45, 106, 79, 0.35)'
    ctx.beginPath()
    ctx.ellipse(size * 0.5, size * 0.92, size * 0.7, size * 0.18, 0, 0, Math.PI * 2)
    ctx.fill()
  })
  const groundTex = makeTexture(512, (ctx, size) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, size)
    gradient.addColorStop(0, '#95d5b2')
    gradient.addColorStop(1, '#52796f')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, size, size)
    ctx.fillStyle = 'rgba(255,255,255,0.15)'
    for (let i = 0; i < 50; i += 1) {
      ctx.fillRect((i * 53) % size, (i * 31) % size, 14, 4)
    }
  })
  const glow = makeTexture(512, (ctx, size) => {
    const gradient = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2)
    gradient.addColorStop(0, 'rgba(255, 244, 180, 0.95)')
    gradient.addColorStop(0.4, 'rgba(255, 214, 102, 0.35)')
    gradient.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, size, size)
  })
  textures.push(sky, groundTex, glow)

  const bg = new THREE.Mesh(new THREE.PlaneGeometry(36, 20), new THREE.MeshBasicMaterial({ map: sky }))
  bg.position.set(0, 0.4, -7)
  root.add(bg)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 16), new THREE.MeshLambertMaterial({ map: groundTex, flatShading: true }))
  floor.rotation.x = -Math.PI / 2
  floor.position.y = -3.4
  root.add(floor)

  const trees: THREE.Object3D[] = []
  const spots = [
    [-8.2, -2.2, 2.4, 1.15],
    [-5.6, -3.4, 2.8, 1.35],
    [6.2, -2.6, 2.5, 1.2],
    [8.4, -3.6, 3, 1.4],
    [-1.5, -4.5, 2.2, 1.3],
    [2.8, -4.2, 2.6, 1.25],
  ]
  for (const [x, z, height, canopy] of spots) {
    const group = new THREE.Group()
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, height, 6), lambert(0x8d5a3b))
    trunk.position.y = height / 2
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(canopy, 8, 6), lambert(x > 0 ? 0x40916c : 0x2d6a4f))
    leaf.position.y = height + canopy * 0.35
    const leaf2 = new THREE.Mesh(new THREE.SphereGeometry(canopy * 0.72, 8, 6), lambert(0x74c69d))
    leaf2.position.set(0.35, height + canopy * 0.15, 0.2)
    group.add(trunk, leaf, leaf2)
    group.position.set(x, -3.4, z)
    root.add(group)
    trees.push(group)
  }

  for (let i = 0; i < 8; i += 1) {
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.28 + (i % 3) * 0.08, 7, 5), lambert(i % 2 ? 0x52b788 : 0x95d5b2))
    bush.position.set(-6 + i * 1.6, -3.15, 0.4)
    root.add(bush)
    const flower = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 5), lambert(i % 2 ? 0xff6b6b : 0xffd166))
    flower.position.set(-6 + i * 1.6, -2.85, 0.7)
    root.add(flower)
  }

  const flies: { sprite: THREE.Sprite; seed: number }[] = []
  const flyMat = new THREE.SpriteMaterial({ map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
  for (let i = 0; i < 14; i += 1) {
    const sprite = new THREE.Sprite(flyMat)
    sprite.scale.setScalar(0.18 + (i % 3) * 0.05)
    sprite.position.set(-6 + (i % 7) * 1.8, -1 + (i % 4) * 0.7, 0.5)
    root.add(sprite)
    flies.push({ sprite, seed: i })
  }

  return {
    textures,
    tick: (time) => {
      trees.forEach((tree, index) => {
        tree.rotation.z = Math.sin(time * 0.6 + index) * 0.015
      })
      for (const fly of flies) {
        fly.sprite.position.x += Math.sin(time * 0.7 + fly.seed) * 0.004
        fly.sprite.position.y += Math.cos(time * 0.9 + fly.seed) * 0.003
      }
    },
  }
}
