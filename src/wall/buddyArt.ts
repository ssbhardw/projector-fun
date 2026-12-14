/* Hand-drawn (canvas) original buddy characters for the Critter Meadow and Fairy Castle worlds.
   Every character here is an original design drawn in code. */

export type BuddyId =
  | 'pip'
  | 'fern'
  | 'nimbus'
  | 'morel'
  | 'pebble'
  | 'lumi'
  | 'bramble'
  | 'flutter'
  | 'pippin'
  | 'luna'
  | 'orin'
  | 'rosalind'

const INK = '#2a1a12'

type Ctx = CanvasRenderingContext2D

function shape(ctx: Ctx, fill: string, draw: () => void, lw = 7) {
  ctx.beginPath()
  draw()
  ctx.fillStyle = fill
  ctx.fill()
  if (lw > 0) {
    ctx.lineWidth = lw
    ctx.strokeStyle = INK
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    ctx.stroke()
  }
}

function line(ctx: Ctx, draw: () => void, lw = 6, color = INK) {
  ctx.beginPath()
  draw()
  ctx.lineWidth = lw
  ctx.strokeStyle = color
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.stroke()
}

function ellipse(ctx: Ctx, x: number, y: number, rx: number, ry: number, rot = 0) {
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2)
}

function dotEye(ctx: Ctx, x: number, y: number, r: number) {
  ctx.beginPath()
  ellipse(ctx, x, y, r, r * 1.2)
  ctx.fillStyle = INK
  ctx.fill()
  ctx.beginPath()
  ellipse(ctx, x - r * 0.3, y - r * 0.4, r * 0.35, r * 0.38)
  ctx.fillStyle = '#ffffff'
  ctx.fill()
}

function bigEye(ctx: Ctx, x: number, y: number, r: number, iris = '#3b2a6b') {
  shape(ctx, '#ffffff', () => ellipse(ctx, x, y, r, r * 1.1), 4)
  ctx.beginPath()
  ellipse(ctx, x, y + r * 0.08, r * 0.62, r * 0.75)
  ctx.fillStyle = iris
  ctx.fill()
  ctx.beginPath()
  ellipse(ctx, x - r * 0.25, y - r * 0.35, r * 0.26, r * 0.3)
  ctx.fillStyle = '#ffffff'
  ctx.fill()
}

function smile(ctx: Ctx, x: number, y: number, w: number, lw = 5) {
  line(ctx, () => {
    ctx.moveTo(x - w, y)
    ctx.quadraticCurveTo(x, y + w * 0.9, x + w, y)
  }, lw)
}

function blush(ctx: Ctx, x: number, y: number, r: number, color: string) {
  ctx.beginPath()
  ellipse(ctx, x, y, r, r * 0.7)
  ctx.fillStyle = color
  ctx.fill()
}

function star(ctx: Ctx, x: number, y: number, r: number, fill: string, lw = 4) {
  shape(ctx, fill, () => {
    for (let i = 0; i < 10; i += 1) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5
      const rr = i % 2 === 0 ? r : r * 0.45
      const px = x + Math.cos(a) * rr
      const py = y + Math.sin(a) * rr
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.closePath()
  }, lw)
}

function flower(ctx: Ctx, x: number, y: number, r: number, petal: string, middle = '#ffd84a') {
  for (let i = 0; i < 5; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5
    shape(ctx, petal, () => ellipse(ctx, x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7, r * 0.5, r * 0.5), 4)
  }
  shape(ctx, middle, () => ellipse(ctx, x, y, r * 0.42, r * 0.42), 4)
}

/* ---------------- Critter Meadow ---------------- */

// Pip: a round puffball bird, coral with a cream belly and a little feather tuft.
function pip(ctx: Ctx) {
  // tail feathers
  shape(ctx, '#f28b6e', () => ellipse(ctx, 405, 320, 44, 18, -0.45))
  shape(ctx, '#f28b6e', () => ellipse(ctx, 410, 370, 44, 18, 0.35))
  // feet
  line(ctx, () => {
    ctx.moveTo(215, 440)
    ctx.lineTo(210, 470)
    ctx.moveTo(295, 440)
    ctx.lineTo(300, 470)
  }, 8, '#d9772f')
  // body
  shape(ctx, '#f7a183', () => ellipse(ctx, 256, 300, 150, 145))
  shape(ctx, '#fff0d8', () => ellipse(ctx, 256, 345, 90, 80), 0)
  // small feather tuft
  shape(ctx, '#f28b6e', () => {
    ctx.moveTo(226, 164)
    ctx.quadraticCurveTo(214, 128, 236, 112)
    ctx.quadraticCurveTo(236, 134, 250, 154)
    ctx.quadraticCurveTo(262, 118, 290, 116)
    ctx.quadraticCurveTo(270, 136, 270, 158)
    ctx.closePath()
  }, 6)
  // wings
  shape(ctx, '#ef8f72', () => ellipse(ctx, 118, 320, 30, 62, 0.3))
  shape(ctx, '#ef8f72', () => ellipse(ctx, 394, 320, 30, 62, -0.3))
  dotEye(ctx, 205, 275, 17)
  dotEye(ctx, 307, 275, 17)
  // beak
  shape(ctx, '#f2a93b', () => {
    ctx.moveTo(236, 300)
    ctx.lineTo(276, 300)
    ctx.lineTo(256, 326)
    ctx.closePath()
  }, 5)
  blush(ctx, 175, 310, 18, 'rgba(230,90,90,0.35)')
  blush(ctx, 337, 310, 18, 'rgba(230,90,90,0.35)')
}

// Fern: a striped leaf-eared bunny-fox, moss green with cream stripes.
function fern(ctx: Ctx) {
  // bushy tail
  shape(ctx, '#7fb069', () => {
    ctx.moveTo(330, 400)
    ctx.quadraticCurveTo(440, 400, 450, 300)
    ctx.quadraticCurveTo(455, 250, 420, 240)
    ctx.quadraticCurveTo(420, 320, 330, 350)
    ctx.closePath()
  })
  shape(ctx, '#f3f0d0', () => ellipse(ctx, 432, 262, 20, 22), 5)
  // leaf ears
  for (const side of [-1, 1]) {
    ctx.save()
    ctx.translate(256 + side * 62, 190)
    ctx.rotate(side * 0.35)
    shape(ctx, '#5d9a4e', () => {
      ctx.moveTo(0, 10)
      ctx.quadraticCurveTo(-42, -70, 0, -160)
      ctx.quadraticCurveTo(42, -70, 0, 10)
      ctx.closePath()
    })
    line(ctx, () => {
      ctx.moveTo(0, 0)
      ctx.lineTo(0, -130)
      ctx.moveTo(0, -60)
      ctx.lineTo(-16, -85)
      ctx.moveTo(0, -90)
      ctx.lineTo(16, -112)
    }, 4, '#3f7336')
    ctx.restore()
  }
  // feet
  shape(ctx, '#7fb069', () => ellipse(ctx, 200, 455, 42, 20))
  shape(ctx, '#7fb069', () => ellipse(ctx, 312, 455, 42, 20))
  // body
  shape(ctx, '#7fb069', () => ellipse(ctx, 256, 370, 100, 90))
  shape(ctx, '#f3f0d0', () => ellipse(ctx, 256, 385, 58, 60), 0)
  // arms
  shape(ctx, '#7fb069', () => ellipse(ctx, 165, 360, 22, 40, 0.5))
  shape(ctx, '#7fb069', () => ellipse(ctx, 347, 360, 22, 40, -0.5))
  // head
  shape(ctx, '#7fb069', () => ellipse(ctx, 256, 240, 118, 95))
  // stripes on forehead
  line(ctx, () => {
    ctx.moveTo(236, 160)
    ctx.quadraticCurveTo(240, 180, 232, 196)
    ctx.moveTo(276, 160)
    ctx.quadraticCurveTo(272, 180, 280, 196)
  }, 9, '#f3f0d0')
  // muzzle
  shape(ctx, '#f3f0d0', () => ellipse(ctx, 256, 275, 52, 34), 0)
  dotEye(ctx, 210, 235, 16)
  dotEye(ctx, 302, 235, 16)
  shape(ctx, '#3a2a22', () => {
    ctx.moveTo(244, 262)
    ctx.lineTo(268, 262)
    ctx.lineTo(256, 276)
    ctx.closePath()
  }, 3)
  smile(ctx, 256, 284, 14, 4)
  blush(ctx, 172, 262, 16, 'rgba(230,110,110,0.35)')
  blush(ctx, 340, 262, 16, 'rgba(230,110,110,0.35)')
}

// Nimbus: a little cloud sheep that floats, with a sleepy smile.
function nimbus(ctx: Ctx) {
  // dangling legs
  for (const x of [200, 240, 280, 318]) {
    line(ctx, () => {
      ctx.moveTo(x, 380)
      ctx.lineTo(x - 4, 440)
    }, 12, '#6b5a7a')
    shape(ctx, '#6b5a7a', () => ellipse(ctx, x - 5, 444, 12, 9), 4)
  }
  // cloud body
  shape(ctx, '#fbfbff', () => {
    ctx.moveTo(120, 330)
    ctx.arc(120, 290, 50, Math.PI * 0.5, Math.PI * 1.5)
    ctx.arc(180, 215, 62, Math.PI * 1.05, Math.PI * 1.75)
    ctx.arc(262, 190, 70, Math.PI * 1.1, Math.PI * 1.9)
    ctx.arc(345, 220, 60, Math.PI * 1.25, Math.PI * 2.0)
    ctx.arc(395, 290, 50, Math.PI * 1.5, Math.PI * 0.5)
    ctx.quadraticCurveTo(380, 370, 256, 375)
    ctx.quadraticCurveTo(130, 370, 120, 330)
    ctx.closePath()
  })
  // face patch
  shape(ctx, '#d9ccf0', () => ellipse(ctx, 256, 290, 72, 58), 5)
  // sleepy eyes
  line(ctx, () => {
    ctx.moveTo(212, 285)
    ctx.quadraticCurveTo(226, 298, 240, 285)
    ctx.moveTo(272, 285)
    ctx.quadraticCurveTo(286, 298, 300, 285)
  }, 6)
  smile(ctx, 256, 306, 14, 4)
  blush(ctx, 200, 305, 14, 'rgba(230,120,150,0.4)')
  blush(ctx, 312, 305, 14, 'rgba(230,120,150,0.4)')
  // little star
  star(ctx, 420, 160, 22, '#ffe27a', 4)
}

// Morel: a mushroom-cap hedgehog with a plum cap and cream spots.
function morel(ctx: Ctx) {
  // feet
  shape(ctx, '#c68a5a', () => ellipse(ctx, 200, 450, 36, 18))
  shape(ctx, '#c68a5a', () => ellipse(ctx, 312, 450, 36, 18))
  // body
  shape(ctx, '#d9a06e', () => ellipse(ctx, 256, 350, 120, 105))
  shape(ctx, '#f6dfbf', () => ellipse(ctx, 256, 375, 70, 65), 0)
  // cap
  shape(ctx, '#8e4b8a', () => {
    ctx.moveTo(86, 290)
    ctx.bezierCurveTo(90, 120, 422, 120, 426, 290)
    ctx.quadraticCurveTo(256, 330, 86, 290)
    ctx.closePath()
  })
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(86, 290)
  ctx.bezierCurveTo(90, 120, 422, 120, 426, 290)
  ctx.quadraticCurveTo(256, 330, 86, 290)
  ctx.closePath()
  ctx.clip()
  ctx.fillStyle = '#fbe9c8'
  for (const [x, y, r] of [[160, 230, 20], [250, 180, 26], [340, 225, 22], [300, 270, 14], [200, 275, 13]] as const) {
    ctx.beginPath()
    ellipse(ctx, x, y, r, r * 0.85)
    ctx.fill()
  }
  ctx.restore()
  // face on the front of the body
  dotEye(ctx, 222, 345, 14)
  dotEye(ctx, 290, 345, 14)
  smile(ctx, 256, 366, 13, 4)
  blush(ctx, 196, 366, 13, 'rgba(220,100,100,0.35)')
  blush(ctx, 316, 366, 13, 'rgba(220,100,100,0.35)')
  // little arms
  shape(ctx, '#c68a5a', () => ellipse(ctx, 150, 380, 20, 30, 0.5))
  shape(ctx, '#c68a5a', () => ellipse(ctx, 362, 380, 20, 30, -0.5))
}

// Pebble: a pebble turtle with a smooth grey stone shell and a flower on top.
function pebble(ctx: Ctx) {
  // legs
  shape(ctx, '#9ccf8a', () => ellipse(ctx, 170, 430, 34, 22))
  shape(ctx, '#9ccf8a', () => ellipse(ctx, 340, 430, 34, 22))
  // tail
  shape(ctx, '#9ccf8a', () => {
    ctx.moveTo(120, 380)
    ctx.lineTo(70, 395)
    ctx.lineTo(120, 410)
    ctx.closePath()
  }, 5)
  // shell
  shape(ctx, '#a7adb8', () => {
    ctx.moveTo(100, 390)
    ctx.bezierCurveTo(100, 200, 412, 200, 412, 390)
    ctx.closePath()
  })
  shape(ctx, '#c3c8d1', () => ellipse(ctx, 200, 290, 40, 22, -0.4), 0)
  line(ctx, () => {
    ctx.moveTo(110, 388)
    ctx.lineTo(402, 388)
  }, 8)
  // pebble speckles
  ctx.fillStyle = '#8b919c'
  for (const [x, y] of [[170, 350], [330, 340], [290, 380]] as const) {
    ctx.beginPath()
    ellipse(ctx, x, y, 8, 6)
    ctx.fill()
  }
  // flower on shell
  line(ctx, () => {
    ctx.moveTo(256, 215)
    ctx.lineTo(256, 180)
  }, 6, '#3f7336')
  flower(ctx, 256, 160, 26, '#ff8fb8')
  // head
  shape(ctx, '#9ccf8a', () => ellipse(ctx, 256, 420, 62, 46))
  dotEye(ctx, 234, 412, 11)
  dotEye(ctx, 278, 412, 11)
  smile(ctx, 256, 430, 11, 4)
}

// Lumi: a firefly bug with a glowing golden tail.
function lumi(ctx: Ctx) {
  // glow
  const g = ctx.createRadialGradient(256, 400, 10, 256, 400, 130)
  g.addColorStop(0, 'rgba(255,240,120,0.85)')
  g.addColorStop(1, 'rgba(255,240,120,0)')
  ctx.fillStyle = g
  ctx.fillRect(100, 260, 312, 252)
  // wings
  shape(ctx, 'rgba(220,240,255,0.85)', () => ellipse(ctx, 160, 250, 70, 36, -0.6), 5)
  shape(ctx, 'rgba(220,240,255,0.85)', () => ellipse(ctx, 352, 250, 70, 36, 0.6), 5)
  // legs
  line(ctx, () => {
    ctx.moveTo(200, 330)
    ctx.lineTo(170, 360)
    ctx.moveTo(312, 330)
    ctx.lineTo(342, 360)
  }, 7)
  // glowing abdomen
  shape(ctx, '#ffe45c', () => ellipse(ctx, 256, 385, 62, 70))
  // body
  shape(ctx, '#4b4a7a', () => ellipse(ctx, 256, 290, 78, 85))
  // antennae
  line(ctx, () => {
    ctx.moveTo(230, 215)
    ctx.quadraticCurveTo(210, 170, 185, 160)
    ctx.moveTo(282, 215)
    ctx.quadraticCurveTo(302, 170, 327, 160)
  }, 6)
  shape(ctx, '#ffe45c', () => ellipse(ctx, 182, 158, 10, 10), 4)
  shape(ctx, '#ffe45c', () => ellipse(ctx, 330, 158, 10, 10), 4)
  bigEye(ctx, 226, 285, 22, '#2a2450')
  bigEye(ctx, 286, 285, 22, '#2a2450')
  smile(ctx, 256, 318, 12, 4)
  blush(ctx, 200, 312, 12, 'rgba(255,140,160,0.45)')
  blush(ctx, 312, 312, 12, 'rgba(255,140,160,0.45)')
}

/* ---------------- Fairy Castle ---------------- */

// Bramble: a friendly little dragon, teal with a peach belly and small wings.
function bramble(ctx: Ctx) {
  // tail with leaf tip
  shape(ctx, '#4fb3a5', () => {
    ctx.moveTo(330, 410)
    ctx.quadraticCurveTo(440, 420, 440, 340)
    ctx.quadraticCurveTo(420, 370, 340, 370)
    ctx.closePath()
  })
  shape(ctx, '#7cc46a', () => ellipse(ctx, 446, 326, 16, 26, 0.6), 5)
  // wings
  shape(ctx, '#b7e3d6', () => {
    ctx.moveTo(170, 300)
    ctx.quadraticCurveTo(80, 220, 70, 300)
    ctx.quadraticCurveTo(110, 290, 120, 330)
    ctx.quadraticCurveTo(140, 310, 175, 340)
    ctx.closePath()
  })
  shape(ctx, '#b7e3d6', () => {
    ctx.moveTo(342, 300)
    ctx.quadraticCurveTo(432, 220, 442, 300)
    ctx.quadraticCurveTo(402, 290, 392, 330)
    ctx.quadraticCurveTo(372, 310, 337, 340)
    ctx.closePath()
  })
  // feet
  shape(ctx, '#4fb3a5', () => ellipse(ctx, 205, 455, 38, 20))
  shape(ctx, '#4fb3a5', () => ellipse(ctx, 307, 455, 38, 20))
  // body
  shape(ctx, '#4fb3a5', () => ellipse(ctx, 256, 370, 100, 90))
  shape(ctx, '#ffd9b0', () => ellipse(ctx, 256, 385, 58, 60), 0)
  line(ctx, () => {
    ctx.moveTo(215, 370)
    ctx.quadraticCurveTo(256, 380, 297, 370)
    ctx.moveTo(212, 400)
    ctx.quadraticCurveTo(256, 412, 300, 400)
  }, 4, '#e8b98a')
  // arms
  shape(ctx, '#4fb3a5', () => ellipse(ctx, 165, 365, 22, 38, 0.5))
  shape(ctx, '#4fb3a5', () => ellipse(ctx, 347, 365, 22, 38, -0.5))
  // horns
  shape(ctx, '#f4e3b8', () => {
    ctx.moveTo(200, 150)
    ctx.quadraticCurveTo(180, 100, 195, 70)
    ctx.quadraticCurveTo(220, 105, 226, 140)
    ctx.closePath()
  }, 5)
  shape(ctx, '#f4e3b8', () => {
    ctx.moveTo(312, 150)
    ctx.quadraticCurveTo(332, 100, 317, 70)
    ctx.quadraticCurveTo(292, 105, 286, 140)
    ctx.closePath()
  }, 5)
  // head
  shape(ctx, '#4fb3a5', () => ellipse(ctx, 256, 220, 110, 92))
  // snout
  shape(ctx, '#ffd9b0', () => ellipse(ctx, 256, 262, 50, 30), 5)
  ctx.fillStyle = INK
  for (const x of [240, 272]) {
    ctx.beginPath()
    ellipse(ctx, x, 254, 4, 5)
    ctx.fill()
  }
  bigEye(ctx, 214, 210, 22, '#2f6b4f')
  bigEye(ctx, 298, 210, 22, '#2f6b4f')
  smile(ctx, 256, 270, 14, 4)
  blush(ctx, 180, 245, 14, 'rgba(230,110,110,0.35)')
  blush(ctx, 332, 245, 14, 'rgba(230,110,110,0.35)')
}

// Flutter: a fairy with butterfly wings and a petal dress.
function flutter(ctx: Ctx) {
  // wings
  for (const side of [-1, 1]) {
    shape(ctx, '#ffc3e0', () => ellipse(ctx, 256 + side * 95, 230, 85, 55, side * -0.5), 5)
    shape(ctx, '#c9b6f5', () => ellipse(ctx, 256 + side * 80, 320, 65, 42, side * 0.5), 5)
    ctx.fillStyle = 'rgba(255,255,255,0.8)'
    for (const [dx, dy] of [[100, 225], [75, 320]] as const) {
      ctx.beginPath()
      ellipse(ctx, 256 + side * dx, dy, 12, 12)
      ctx.fill()
    }
  }
  // legs
  line(ctx, () => {
    ctx.moveTo(240, 420)
    ctx.lineTo(236, 465)
    ctx.moveTo(272, 420)
    ctx.lineTo(276, 465)
  }, 8)
  shape(ctx, '#d9557a', () => ellipse(ctx, 232, 468, 14, 8), 4)
  shape(ctx, '#d9557a', () => ellipse(ctx, 280, 468, 14, 8), 4)
  // dress (petal skirt)
  shape(ctx, '#f27ba6', () => {
    ctx.moveTo(226, 280)
    ctx.lineTo(286, 280)
    ctx.quadraticCurveTo(330, 360, 320, 420)
    ctx.quadraticCurveTo(290, 405, 276, 425)
    ctx.quadraticCurveTo(256, 405, 236, 425)
    ctx.quadraticCurveTo(222, 405, 192, 420)
    ctx.quadraticCurveTo(182, 360, 226, 280)
    ctx.closePath()
  })
  // arms
  line(ctx, () => {
    ctx.moveTo(228, 290)
    ctx.lineTo(190, 330)
    ctx.moveTo(284, 290)
    ctx.quadraticCurveTo(320, 270, 335, 235)
  }, 12, '#f6d3b8')
  // hair
  shape(ctx, '#c4623a', () => ellipse(ctx, 256, 200, 78, 80))
  // antennae
  line(ctx, () => {
    ctx.moveTo(236, 130)
    ctx.quadraticCurveTo(220, 100, 205, 100)
    ctx.moveTo(276, 130)
    ctx.quadraticCurveTo(292, 100, 307, 100)
  }, 5)
  // face
  shape(ctx, '#f6d3b8', () => ellipse(ctx, 256, 205, 56, 58))
  // bangs
  shape(ctx, '#c4623a', () => {
    ctx.moveTo(200, 195)
    ctx.quadraticCurveTo(210, 135, 256, 140)
    ctx.quadraticCurveTo(302, 135, 312, 195)
    ctx.quadraticCurveTo(290, 170, 256, 178)
    ctx.quadraticCurveTo(222, 170, 200, 195)
    ctx.closePath()
  }, 5)
  dotEye(ctx, 234, 210, 10)
  dotEye(ctx, 278, 210, 10)
  smile(ctx, 256, 228, 11, 4)
  blush(ctx, 216, 226, 10, 'rgba(230,110,110,0.4)')
  blush(ctx, 296, 226, 10, 'rgba(230,110,110,0.4)')
}

// Pippin: a knight kid with a wooden sword and a little pot helmet.
function pippin(ctx: Ctx) {
  // legs
  shape(ctx, '#5b4a8a', () => ellipse(ctx, 228, 440, 18, 30))
  shape(ctx, '#5b4a8a', () => ellipse(ctx, 284, 440, 18, 30))
  shape(ctx, '#6b4a2e', () => ellipse(ctx, 224, 466, 24, 11))
  shape(ctx, '#6b4a2e', () => ellipse(ctx, 288, 466, 24, 11))
  // tunic
  shape(ctx, '#e2703a', () => {
    ctx.moveTo(206, 290)
    ctx.lineTo(306, 290)
    ctx.lineTo(326, 420)
    ctx.lineTo(186, 420)
    ctx.closePath()
  })
  shape(ctx, '#f2c14e', () => {
    ctx.moveTo(186, 400)
    ctx.lineTo(326, 400)
    ctx.lineTo(326, 420)
    ctx.lineTo(186, 420)
    ctx.closePath()
  }, 4)
  // shield
  shape(ctx, '#5aa0d6', () => {
    ctx.moveTo(140, 320)
    ctx.lineTo(200, 320)
    ctx.lineTo(200, 370)
    ctx.quadraticCurveTo(170, 405, 140, 370)
    ctx.closePath()
  })
  star(ctx, 170, 350, 16, '#ffe27a', 3)
  // sword arm
  line(ctx, () => {
    ctx.moveTo(304, 305)
    ctx.lineTo(345, 330)
  }, 16, '#e2703a')
  // wooden sword
  shape(ctx, '#c99458', () => {
    ctx.moveTo(338, 320)
    ctx.lineTo(372, 190)
    ctx.quadraticCurveTo(384, 170, 392, 192)
    ctx.lineTo(360, 326)
    ctx.closePath()
  }, 5)
  line(ctx, () => {
    ctx.moveTo(326, 318)
    ctx.lineTo(372, 332)
  }, 10, '#8a5a34')
  // head
  shape(ctx, '#e8b88e', () => ellipse(ctx, 256, 225, 62, 60))
  // helmet (pot with a brim)
  shape(ctx, '#a9b4c2', () => {
    ctx.moveTo(190, 210)
    ctx.bezierCurveTo(190, 120, 322, 120, 322, 210)
    ctx.closePath()
  })
  shape(ctx, '#8e9aaa', () => ellipse(ctx, 256, 212, 80, 12), 5)
  shape(ctx, '#e2554f', () => {
    ctx.moveTo(256, 140)
    ctx.quadraticCurveTo(300, 80, 330, 110)
    ctx.quadraticCurveTo(300, 120, 270, 150)
    ctx.closePath()
  }, 5)
  dotEye(ctx, 234, 232, 10)
  dotEye(ctx, 278, 232, 10)
  smile(ctx, 256, 250, 12, 4)
  blush(ctx, 214, 246, 10, 'rgba(230,110,110,0.4)')
  blush(ctx, 298, 246, 10, 'rgba(230,110,110,0.4)')
}

// Luna: a unicorn with a curly mane in sunset colours.
function luna(ctx: Ctx) {
  // tail
  shape(ctx, '#f29ac0', () => {
    ctx.moveTo(130, 330)
    ctx.quadraticCurveTo(60, 350, 70, 430)
    ctx.quadraticCurveTo(100, 400, 110, 440)
    ctx.quadraticCurveTo(130, 400, 150, 380)
    ctx.closePath()
  })
  // legs
  for (const x of [180, 225, 290, 335]) shape(ctx, '#fbf7f2', () => ellipse(ctx, x, 420, 18, 45), 6)
  for (const x of [180, 225, 290, 335]) shape(ctx, '#d8c3e8', () => ellipse(ctx, x, 460, 18, 10), 4)
  // body
  shape(ctx, '#fbf7f2', () => ellipse(ctx, 250, 350, 125, 75))
  // neck and head
  shape(ctx, '#fbf7f2', () => {
    ctx.moveTo(310, 330)
    ctx.quadraticCurveTo(330, 220, 350, 190)
    ctx.lineTo(410, 210)
    ctx.quadraticCurveTo(400, 280, 380, 350)
    ctx.closePath()
  })
  shape(ctx, '#fbf7f2', () => ellipse(ctx, 385, 200, 62, 48, -0.2))
  // muzzle
  shape(ctx, '#f7dfe6', () => ellipse(ctx, 432, 222, 26, 20, -0.2), 5)
  ctx.fillStyle = INK
  ctx.beginPath()
  ellipse(ctx, 440, 222, 4, 5)
  ctx.fill()
  // ear
  shape(ctx, '#fbf7f2', () => {
    ctx.moveTo(350, 165)
    ctx.lineTo(345, 120)
    ctx.lineTo(375, 150)
    ctx.closePath()
  }, 5)
  // horn (spiral)
  shape(ctx, '#f6d36b', () => {
    ctx.moveTo(380, 158)
    ctx.lineTo(405, 60)
    ctx.lineTo(400, 160)
    ctx.closePath()
  }, 5)
  line(ctx, () => {
    ctx.moveTo(386, 135)
    ctx.lineTo(402, 128)
    ctx.moveTo(391, 110)
    ctx.lineTo(404, 104)
    ctx.moveTo(396, 86)
    ctx.lineTo(405, 82)
  }, 3, '#c99a2e')
  // mane curls
  const mane = ['#f29ac0', '#f6b26b', '#ffe27a', '#b9a3ee']
  mane.forEach((c, i) => {
    shape(ctx, c, () => ellipse(ctx, 338 - i * 6, 175 + i * 42, 30, 26, 0.3), 5)
  })
  // forelock
  shape(ctx, '#f29ac0', () => ellipse(ctx, 372, 160, 22, 16, -0.3), 5)
  bigEye(ctx, 392, 196, 15, '#5a3a7a')
  smile(ctx, 425, 232, 8, 3)
  blush(ctx, 380, 225, 10, 'rgba(230,110,110,0.35)')
  // little sparkle
  star(ctx, 110, 200, 18, '#ffe27a', 4)
}

// Orin: a moon owl, midnight blue with a crescent on its chest.
function orin(ctx: Ctx) {
  // feet
  shape(ctx, '#e0a94a', () => ellipse(ctx, 222, 455, 22, 11))
  shape(ctx, '#e0a94a', () => ellipse(ctx, 290, 455, 22, 11))
  // ear tufts
  shape(ctx, '#3d4478', () => {
    ctx.moveTo(160, 190)
    ctx.lineTo(140, 110)
    ctx.lineTo(215, 160)
    ctx.closePath()
  })
  shape(ctx, '#3d4478', () => {
    ctx.moveTo(352, 190)
    ctx.lineTo(372, 110)
    ctx.lineTo(297, 160)
    ctx.closePath()
  })
  // body
  shape(ctx, '#3d4478', () => ellipse(ctx, 256, 310, 125, 150))
  // wings
  shape(ctx, '#313866', () => ellipse(ctx, 142, 330, 28, 80, 0.15))
  shape(ctx, '#313866', () => ellipse(ctx, 370, 330, 28, 80, -0.15))
  // face discs
  shape(ctx, '#c9cdea', () => ellipse(ctx, 212, 240, 50, 52), 5)
  shape(ctx, '#c9cdea', () => ellipse(ctx, 300, 240, 50, 52), 5)
  bigEye(ctx, 212, 240, 26, '#f2b134')
  bigEye(ctx, 300, 240, 26, '#f2b134')
  // beak
  shape(ctx, '#e0a94a', () => {
    ctx.moveTo(244, 270)
    ctx.lineTo(268, 270)
    ctx.lineTo(256, 292)
    ctx.closePath()
  }, 4)
  // belly with crescent moon
  shape(ctx, '#dfe2f5', () => ellipse(ctx, 256, 370, 72, 70), 5)
  ctx.save()
  ctx.beginPath()
  ellipse(ctx, 256, 370, 40, 40)
  ctx.fillStyle = '#f6d36b'
  ctx.fill()
  ctx.beginPath()
  ellipse(ctx, 274, 360, 34, 34)
  ctx.fillStyle = '#dfe2f5'
  ctx.fill()
  ctx.restore()
}

// Rosalind: a princess with deep brown skin, curly black hair, a rose-pink gown and a flower crown.
function rosalind(ctx: Ctx) {
  const skin = '#8d5a3b'
  // hair back
  shape(ctx, '#241a1a', () => ellipse(ctx, 256, 200, 92, 95))
  // gown
  shape(ctx, '#e8618c', () => {
    ctx.moveTo(222, 285)
    ctx.lineTo(290, 285)
    ctx.quadraticCurveTo(350, 380, 370, 480)
    ctx.lineTo(142, 480)
    ctx.quadraticCurveTo(162, 380, 222, 285)
    ctx.closePath()
  })
  shape(ctx, '#f7a8c2', () => {
    ctx.moveTo(150, 455)
    ctx.quadraticCurveTo(256, 440, 362, 455)
    ctx.lineTo(370, 480)
    ctx.lineTo(142, 480)
    ctx.closePath()
  }, 4)
  // bodice trim
  shape(ctx, '#f7c948', () => {
    ctx.moveTo(224, 282)
    ctx.lineTo(288, 282)
    ctx.lineTo(292, 300)
    ctx.lineTo(220, 300)
    ctx.closePath()
  }, 4)
  // arms
  line(ctx, () => {
    ctx.moveTo(224, 300)
    ctx.quadraticCurveTo(190, 330, 180, 370)
    ctx.moveTo(288, 300)
    ctx.quadraticCurveTo(325, 320, 340, 290)
  }, 16, skin)
  // neck
  shape(ctx, skin, () => {
    ctx.moveTo(240, 250)
    ctx.lineTo(272, 250)
    ctx.lineTo(272, 290)
    ctx.lineTo(240, 290)
    ctx.closePath()
  }, 0)
  // face
  shape(ctx, skin, () => ellipse(ctx, 256, 200, 58, 62))
  // curls framing the face
  for (const [x, y] of [[196, 170], [200, 215], [316, 170], [312, 215], [222, 132], [290, 132]] as const) {
    shape(ctx, '#241a1a', () => ellipse(ctx, x, y, 24, 24), 4)
  }
  // flower crown
  flower(ctx, 214, 128, 15, '#ffd1e3')
  flower(ctx, 256, 116, 17, '#fff1a8', '#f29ac0')
  flower(ctx, 298, 128, 15, '#ffd1e3')
  dotEye(ctx, 234, 204, 10)
  dotEye(ctx, 278, 204, 10)
  smile(ctx, 256, 224, 12, 4)
  blush(ctx, 214, 222, 11, 'rgba(240,120,130,0.45)')
  blush(ctx, 298, 222, 11, 'rgba(240,120,130,0.45)')
}

const PAINTERS: Record<BuddyId, (ctx: Ctx) => void> = {
  pip,
  fern,
  nimbus,
  morel,
  pebble,
  lumi,
  bramble,
  flutter,
  pippin,
  luna,
  orin,
  rosalind,
}

export function buddyTexture(id: BuddyId): HTMLCanvasElement {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  PAINTERS[id](ctx)
  return canvas
}

/** Surprise flower: a closed bud, or opened into a bloom with a star inside. */
export function surpriseFlowerTexture(open: boolean): HTMLCanvasElement {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  // stem and leaves
  line(ctx, () => {
    ctx.moveTo(128, 170)
    ctx.quadraticCurveTo(124, 210, 128, 246)
  }, 12, '#3f7336')
  shape(ctx, '#6fb35a', () => ellipse(ctx, 96, 214, 30, 13, -0.4), 5)
  shape(ctx, '#6fb35a', () => ellipse(ctx, 160, 222, 30, 13, 0.4), 5)
  if (!open) {
    // leaves wrapped around a bud
    shape(ctx, '#f48fb1', () => {
      ctx.moveTo(128, 50)
      ctx.bezierCurveTo(190, 90, 180, 170, 128, 180)
      ctx.bezierCurveTo(76, 170, 66, 90, 128, 50)
      ctx.closePath()
    })
    shape(ctx, '#6fb35a', () => {
      ctx.moveTo(128, 182)
      ctx.quadraticCurveTo(84, 170, 80, 110)
      ctx.quadraticCurveTo(104, 140, 128, 150)
      ctx.quadraticCurveTo(152, 140, 176, 110)
      ctx.quadraticCurveTo(172, 170, 128, 182)
      ctx.closePath()
    }, 5)
  } else {
    for (let i = 0; i < 7; i += 1) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 7
      shape(ctx, i % 2 ? '#f7a8c4' : '#f48fb1', () => ellipse(ctx, 128 + Math.cos(a) * 52, 112 + Math.sin(a) * 52, 34, 30, a), 5)
    }
    const g = ctx.createRadialGradient(128, 112, 4, 128, 112, 50)
    g.addColorStop(0, 'rgba(255,250,200,1)')
    g.addColorStop(1, 'rgba(255,230,120,0.2)')
    ctx.fillStyle = g
    ctx.beginPath()
    ellipse(ctx, 128, 112, 44, 44)
    ctx.fill()
    star(ctx, 128, 112, 30, '#ffd23f', 4)
  }
  return canvas
}

