/* Hand-drawn (canvas) buddy characters for the Pokemon and Disney worlds.
   All art is drawn here in code; no official art files are used. */

export type BuddyId =
  | 'pikachu'
  | 'charmander'
  | 'squirtle'
  | 'bulbasaur'
  | 'jigglypuff'
  | 'eevee'
  | 'psyduck'
  | 'mickey'
  | 'minnie'
  | 'elsa'
  | 'olaf'
  | 'stitch'
  | 'moana'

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

function eye(ctx: Ctx, x: number, y: number, r: number, iris?: string) {
  shape(ctx, '#ffffff', () => ellipse(ctx, x, y, r, r * 1.15), 4)
  ctx.beginPath()
  ellipse(ctx, x, y + r * 0.08, r * 0.62, r * 0.78)
  ctx.fillStyle = iris ?? '#1b1b1b'
  ctx.fill()
  ctx.beginPath()
  ellipse(ctx, x - r * 0.25, y - r * 0.35, r * 0.26, r * 0.3)
  ctx.fillStyle = '#ffffff'
  ctx.fill()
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

function smile(ctx: Ctx, x: number, y: number, w: number, lw = 5) {
  line(ctx, () => {
    ctx.moveTo(x - w, y)
    ctx.quadraticCurveTo(x, y + w * 0.9, x + w, y)
  }, lw)
}

function blush(ctx: Ctx, x: number, y: number, r: number, color: string) {
  ctx.beginPath()
  ellipse(ctx, x, y, r, r * 0.8)
  ctx.fillStyle = color
  ctx.fill()
}

function poly(ctx: Ctx, pts: [number, number][]) {
  ctx.moveTo(pts[0][0], pts[0][1])
  for (const [x, y] of pts.slice(1)) ctx.lineTo(x, y)
  ctx.closePath()
}

/* ---------------- Pokemon ---------------- */

function pikachu(ctx: Ctx) {
  // tail (lightning bolt) behind
  shape(ctx, '#f7d23e', () => poly(ctx, [[330, 330], [380, 300], [360, 270], [420, 240], [400, 200], [470, 150], [440, 230], [470, 250], [410, 300], [430, 320], [350, 370]]))
  shape(ctx, '#8a5a2b', () => poly(ctx, [[330, 330], [350, 370], [320, 372], [312, 340]]), 6)
  // feet
  shape(ctx, '#f7d23e', () => ellipse(ctx, 200, 455, 38, 20))
  shape(ctx, '#f7d23e', () => ellipse(ctx, 300, 455, 38, 20))
  // body
  shape(ctx, '#f7d23e', () => ellipse(ctx, 250, 360, 95, 100))
  // brown back stripes
  ctx.save()
  ctx.beginPath()
  ellipse(ctx, 250, 360, 95, 100)
  ctx.clip()
  ctx.fillStyle = '#9a6232'
  ctx.fillRect(150, 335, 60, 18)
  ctx.fillRect(150, 372, 55, 18)
  ctx.restore()
  // arms
  shape(ctx, '#f7d23e', () => ellipse(ctx, 170, 345, 24, 40, 0.6))
  shape(ctx, '#f7d23e', () => ellipse(ctx, 330, 345, 24, 40, -0.6))
  // ears
  shape(ctx, '#f7d23e', () => {
    ctx.moveTo(180, 150)
    ctx.quadraticCurveTo(140, 70, 120, 30)
    ctx.quadraticCurveTo(175, 55, 222, 120)
    ctx.closePath()
  })
  shape(ctx, '#f7d23e', () => {
    ctx.moveTo(320, 150)
    ctx.quadraticCurveTo(360, 70, 380, 30)
    ctx.quadraticCurveTo(325, 55, 278, 120)
    ctx.closePath()
  })
  ctx.save()
  ctx.fillStyle = INK
  ctx.beginPath()
  ctx.moveTo(120, 30)
  ctx.quadraticCurveTo(140, 55, 150, 75)
  ctx.quadraticCurveTo(135, 60, 128, 50)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
  shape(ctx, INK, () => {
    ctx.moveTo(121, 31)
    ctx.quadraticCurveTo(146, 48, 160, 72)
    ctx.quadraticCurveTo(140, 64, 132, 72)
    ctx.quadraticCurveTo(126, 50, 121, 31)
  }, 3)
  shape(ctx, INK, () => {
    ctx.moveTo(379, 31)
    ctx.quadraticCurveTo(354, 48, 340, 72)
    ctx.quadraticCurveTo(360, 64, 368, 72)
    ctx.quadraticCurveTo(374, 50, 379, 31)
  }, 3)
  // head
  shape(ctx, '#f7d23e', () => ellipse(ctx, 250, 200, 118, 100))
  blush(ctx, 168, 232, 24, '#e8453c')
  blush(ctx, 332, 232, 24, '#e8453c')
  dotEye(ctx, 207, 190, 16)
  dotEye(ctx, 293, 190, 16)
  ctx.beginPath()
  ellipse(ctx, 250, 218, 6, 4)
  ctx.fillStyle = INK
  ctx.fill()
  line(ctx, () => {
    ctx.moveTo(226, 232)
    ctx.quadraticCurveTo(238, 244, 250, 233)
    ctx.quadraticCurveTo(262, 244, 274, 232)
  }, 5)
}

function charmander(ctx: Ctx) {
  // tail with flame
  line(ctx, () => {
    ctx.moveTo(320, 380)
    ctx.quadraticCurveTo(420, 390, 440, 300)
  }, 34, INK)
  line(ctx, () => {
    ctx.moveTo(320, 380)
    ctx.quadraticCurveTo(420, 390, 440, 300)
  }, 22, '#f28c28')
  shape(ctx, '#f26a1b', () => {
    ctx.moveTo(440, 300)
    ctx.quadraticCurveTo(400, 270, 425, 225)
    ctx.quadraticCurveTo(430, 250, 445, 240)
    ctx.quadraticCurveTo(450, 190, 470, 170)
    ctx.quadraticCurveTo(500, 220, 480, 265)
    ctx.quadraticCurveTo(470, 295, 440, 300)
  }, 5)
  shape(ctx, '#ffd23f', () => {
    ctx.moveTo(444, 290)
    ctx.quadraticCurveTo(430, 265, 450, 240)
    ctx.quadraticCurveTo(470, 260, 466, 280)
    ctx.quadraticCurveTo(458, 294, 444, 290)
  }, 0)
  // feet
  shape(ctx, '#f28c28', () => ellipse(ctx, 205, 458, 40, 20))
  shape(ctx, '#f28c28', () => ellipse(ctx, 295, 458, 40, 20))
  // body
  shape(ctx, '#f28c28', () => ellipse(ctx, 250, 360, 88, 100))
  shape(ctx, '#fbe3a1', () => ellipse(ctx, 250, 380, 55, 72), 0)
  // arms
  shape(ctx, '#f28c28', () => ellipse(ctx, 168, 345, 22, 42, 0.5))
  shape(ctx, '#f28c28', () => ellipse(ctx, 332, 345, 22, 42, -0.5))
  // head
  shape(ctx, '#f28c28', () => ellipse(ctx, 250, 195, 120, 100))
  eye(ctx, 205, 185, 24, '#3b7dd8')
  eye(ctx, 295, 185, 24, '#3b7dd8')
  smile(ctx, 250, 240, 30, 5)
}

function squirtle(ctx: Ctx) {
  // tail
  shape(ctx, '#8fd0ea', () => {
    ctx.moveTo(160, 400)
    ctx.quadraticCurveTo(90, 420, 80, 370)
    ctx.quadraticCurveTo(120, 385, 160, 370)
    ctx.closePath()
  })
  // shell back rim
  shape(ctx, '#f4efe0', () => ellipse(ctx, 250, 350, 118, 108))
  // feet
  shape(ctx, '#8fd0ea', () => ellipse(ctx, 195, 455, 40, 22))
  shape(ctx, '#8fd0ea', () => ellipse(ctx, 305, 455, 40, 22))
  // body/plastron
  shape(ctx, '#f6d98a', () => ellipse(ctx, 250, 355, 88, 92))
  line(ctx, () => {
    ctx.moveTo(170, 345)
    ctx.lineTo(330, 345)
    ctx.moveTo(250, 270)
    ctx.lineTo(250, 345)
    ctx.moveTo(205, 345)
    ctx.lineTo(190, 430)
    ctx.moveTo(295, 345)
    ctx.lineTo(310, 430)
  }, 4, '#b98c3a')
  // arms
  shape(ctx, '#8fd0ea', () => ellipse(ctx, 150, 330, 26, 42, 0.6))
  shape(ctx, '#8fd0ea', () => ellipse(ctx, 350, 330, 26, 42, -0.6))
  // head
  shape(ctx, '#8fd0ea', () => ellipse(ctx, 250, 185, 112, 98))
  eye(ctx, 208, 175, 26, '#7b3f1d')
  eye(ctx, 292, 175, 26, '#7b3f1d')
  smile(ctx, 250, 228, 28, 5)
}

function bulbasaur(ctx: Ctx) {
  // bulb
  shape(ctx, '#5fbf6a', () => {
    ctx.moveTo(250, 60)
    ctx.quadraticCurveTo(190, 110, 180, 190)
    ctx.quadraticCurveTo(170, 270, 250, 285)
    ctx.quadraticCurveTo(330, 270, 320, 190)
    ctx.quadraticCurveTo(310, 110, 250, 60)
  })
  line(ctx, () => {
    ctx.moveTo(250, 70)
    ctx.quadraticCurveTo(235, 170, 250, 280)
    ctx.moveTo(200, 170)
    ctx.quadraticCurveTo(250, 200, 300, 170)
  }, 5, '#2f7d45')
  // legs
  shape(ctx, '#6fc7b0', () => ellipse(ctx, 150, 440, 42, 26))
  shape(ctx, '#6fc7b0', () => ellipse(ctx, 350, 440, 42, 26))
  shape(ctx, '#6fc7b0', () => ellipse(ctx, 215, 455, 36, 24))
  shape(ctx, '#6fc7b0', () => ellipse(ctx, 290, 455, 36, 24))
  // body
  shape(ctx, '#6fc7b0', () => ellipse(ctx, 250, 370, 140, 95))
  // spots
  for (const [x, y, r] of [[150, 350, 16], [345, 345, 18], [180, 410, 12], [330, 410, 13]] as const) blush(ctx, x, y, r, '#2f7d5c')
  // head
  shape(ctx, '#6fc7b0', () => ellipse(ctx, 250, 290, 125, 85))
  // ears pointed
  shape(ctx, '#6fc7b0', () => poly(ctx, [[140, 260], [120, 215], [175, 235]]))
  shape(ctx, '#6fc7b0', () => poly(ctx, [[360, 260], [380, 215], [325, 235]]))
  eye(ctx, 205, 285, 27, '#c8403a')
  eye(ctx, 295, 285, 27, '#c8403a')
  line(ctx, () => {
    ctx.moveTo(215, 335)
    ctx.quadraticCurveTo(250, 350, 285, 335)
  }, 5)
}

function jigglypuff(ctx: Ctx) {
  // feet
  shape(ctx, '#f7b6cf', () => ellipse(ctx, 200, 440, 42, 22))
  shape(ctx, '#f7b6cf', () => ellipse(ctx, 300, 440, 42, 22))
  // ears
  shape(ctx, '#f7b6cf', () => poly(ctx, [[150, 170], [120, 60], [215, 120]]))
  shape(ctx, '#f7b6cf', () => poly(ctx, [[350, 170], [380, 60], [285, 120]]))
  shape(ctx, '#2a1a12', () => poly(ctx, [[150, 150], [134, 85], [190, 122]]), 0)
  shape(ctx, '#2a1a12', () => poly(ctx, [[350, 150], [366, 85], [310, 122]]), 0)
  // body
  shape(ctx, '#f7b6cf', () => ellipse(ctx, 250, 285, 150, 145))
  // arms
  shape(ctx, '#f7b6cf', () => ellipse(ctx, 105, 310, 26, 40, 0.5))
  shape(ctx, '#f7b6cf', () => ellipse(ctx, 395, 310, 26, 40, -0.5))
  // forehead curl
  shape(ctx, '#f7b6cf', () => {
    ctx.moveTo(215, 160)
    ctx.quadraticCurveTo(200, 110, 250, 105)
    ctx.quadraticCurveTo(300, 110, 280, 150)
    ctx.quadraticCurveTo(270, 125, 250, 135)
    ctx.quadraticCurveTo(232, 128, 215, 160)
  }, 5)
  eye(ctx, 200, 270, 42, '#2f8f8a')
  eye(ctx, 300, 270, 42, '#2f8f8a')
  smile(ctx, 250, 345, 18, 5)
}

function eevee(ctx: Ctx) {
  // tail fluffy
  shape(ctx, '#a8703f', () => {
    ctx.moveTo(320, 390)
    ctx.quadraticCurveTo(420, 400, 440, 320)
    ctx.quadraticCurveTo(470, 250, 420, 230)
    ctx.quadraticCurveTo(440, 290, 400, 320)
    ctx.quadraticCurveTo(370, 350, 320, 350)
    ctx.closePath()
  })
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(420, 230)
  ctx.quadraticCurveTo(470, 250, 440, 320)
  ctx.quadraticCurveTo(425, 300, 420, 290)
  ctx.closePath()
  ctx.fillStyle = '#f3e2b8'
  ctx.fill()
  ctx.restore()
  // feet
  shape(ctx, '#a8703f', () => ellipse(ctx, 200, 455, 36, 20))
  shape(ctx, '#a8703f', () => ellipse(ctx, 300, 455, 36, 20))
  // body
  shape(ctx, '#a8703f', () => ellipse(ctx, 250, 370, 85, 90))
  // collar
  shape(ctx, '#f3e2b8', () => {
    ctx.moveTo(170, 290)
    ctx.quadraticCurveTo(250, 340, 330, 290)
    ctx.quadraticCurveTo(345, 330, 300, 350)
    ctx.quadraticCurveTo(250, 365, 200, 350)
    ctx.quadraticCurveTo(155, 330, 170, 290)
  }, 5)
  // ears
  shape(ctx, '#a8703f', () => {
    ctx.moveTo(170, 160)
    ctx.quadraticCurveTo(120, 60, 130, 30)
    ctx.quadraticCurveTo(190, 60, 225, 125)
    ctx.closePath()
  })
  shape(ctx, '#a8703f', () => {
    ctx.moveTo(330, 160)
    ctx.quadraticCurveTo(380, 60, 370, 30)
    ctx.quadraticCurveTo(310, 60, 275, 125)
    ctx.closePath()
  })
  shape(ctx, '#6b4226', () => {
    ctx.moveTo(160, 120)
    ctx.quadraticCurveTo(135, 60, 132, 36)
    ctx.quadraticCurveTo(170, 62, 195, 105)
    ctx.closePath()
  }, 0)
  shape(ctx, '#6b4226', () => {
    ctx.moveTo(340, 120)
    ctx.quadraticCurveTo(365, 60, 368, 36)
    ctx.quadraticCurveTo(330, 62, 305, 105)
    ctx.closePath()
  }, 0)
  // head
  shape(ctx, '#a8703f', () => ellipse(ctx, 250, 205, 115, 98))
  // tuft
  shape(ctx, '#a8703f', () => poly(ctx, [[225, 115], [250, 80], [262, 112], [285, 95], [278, 125]]), 5)
  eye(ctx, 208, 200, 24, '#3a2416')
  eye(ctx, 292, 200, 24, '#3a2416')
  ctx.beginPath()
  ellipse(ctx, 250, 232, 8, 5)
  ctx.fillStyle = INK
  ctx.fill()
  smile(ctx, 250, 245, 18, 4)
}

function psyduck(ctx: Ctx) {
  // feet
  shape(ctx, '#f2d24b', () => ellipse(ctx, 200, 458, 42, 20))
  shape(ctx, '#f2d24b', () => ellipse(ctx, 300, 458, 42, 20))
  // body
  shape(ctx, '#f2d24b', () => ellipse(ctx, 250, 360, 100, 100))
  shape(ctx, '#f8e7a0', () => ellipse(ctx, 250, 380, 62, 70), 0)
  // arms
  shape(ctx, '#f2d24b', () => ellipse(ctx, 150, 350, 26, 46, 0.4))
  shape(ctx, '#f2d24b', () => ellipse(ctx, 350, 350, 26, 46, -0.4))
  // head hairs
  for (const [x, tilt] of [[225, -0.4], [250, 0], [275, 0.4]] as const) {
    shape(ctx, '#2a1a12', () => {
      ctx.moveTo(x - 6, 110)
      ctx.quadraticCurveTo(x + tilt * 40, 60, x + tilt * 60, 50)
      ctx.quadraticCurveTo(x + tilt * 30, 80, x + 6, 110)
      ctx.closePath()
    }, 3)
  }
  // head
  shape(ctx, '#f2d24b', () => ellipse(ctx, 250, 200, 118, 102))
  // blank eyes
  shape(ctx, '#ffffff', () => ellipse(ctx, 208, 190, 28, 32), 5)
  shape(ctx, '#ffffff', () => ellipse(ctx, 292, 190, 28, 32), 5)
  ctx.beginPath()
  ellipse(ctx, 208, 192, 6, 7)
  ellipse(ctx, 292, 192, 6, 7)
  ctx.fillStyle = INK
  ctx.fill()
  // bill
  shape(ctx, '#f1e3b0', () => ellipse(ctx, 250, 245, 62, 30))
  line(ctx, () => {
    ctx.moveTo(215, 250)
    ctx.quadraticCurveTo(250, 262, 285, 250)
  }, 4)
}

/* ---------------- Disney ---------------- */

function mickeyHead(ctx: Ctx, bow: boolean) {
  shape(ctx, '#1c1c1c', () => ellipse(ctx, 135, 135, 72, 72))
  shape(ctx, '#1c1c1c', () => ellipse(ctx, 377, 135, 72, 72))
  shape(ctx, '#1c1c1c', () => ellipse(ctx, 256, 270, 150, 135))
  if (bow) {
    shape(ctx, '#e63950', () => {
      ctx.moveTo(256, 110)
      ctx.quadraticCurveTo(200, 50, 180, 100)
      ctx.quadraticCurveTo(190, 150, 256, 125)
      ctx.quadraticCurveTo(322, 150, 332, 100)
      ctx.quadraticCurveTo(312, 50, 256, 110)
    }, 6)
    for (const [x, y] of [[215, 100], [296, 100], [256, 118]] as const) {
      ctx.beginPath()
      ellipse(ctx, x, y, 8, 8)
      ctx.fillStyle = '#ffffff'
      ctx.fill()
    }
    shape(ctx, '#e63950', () => ellipse(ctx, 256, 116, 16, 18), 5)
  }
  // face
  shape(ctx, '#fff4e0', () => ellipse(ctx, 256, 300, 112, 100), 0)
  // eyes
  shape(ctx, '#ffffff', () => ellipse(ctx, 222, 250, 26, 48), 5)
  shape(ctx, '#ffffff', () => ellipse(ctx, 290, 250, 26, 48), 5)
  ctx.beginPath()
  ellipse(ctx, 228, 262, 12, 24)
  ellipse(ctx, 284, 262, 12, 24)
  ctx.fillStyle = INK
  ctx.fill()
  if (bow) {
    line(ctx, () => {
      ctx.moveTo(196, 215)
      ctx.lineTo(186, 200)
      ctx.moveTo(206, 205)
      ctx.lineTo(202, 188)
      ctx.moveTo(316, 215)
      ctx.lineTo(326, 200)
      ctx.moveTo(306, 205)
      ctx.lineTo(310, 188)
    }, 4)
  }
  // nose
  shape(ctx, '#1c1c1c', () => ellipse(ctx, 256, 318, 30, 20), 4)
  smile(ctx, 256, 350, 42, 5)
}

function mickeyBody(ctx: Ctx, dress: boolean) {
  if (dress) {
    shape(ctx, '#e63950', () => poly(ctx, [[200, 390], [312, 390], [360, 480], [152, 480]]))
    for (const [x, y] of [[220, 430], [290, 430], [256, 455], [190, 465], [322, 465]] as const) {
      ctx.beginPath()
      ellipse(ctx, x, y, 10, 10)
      ctx.fillStyle = '#ffffff'
      ctx.fill()
    }
  } else {
    shape(ctx, '#e63950', () => {
      ctx.moveTo(196, 395)
      ctx.lineTo(316, 395)
      ctx.lineTo(316, 470)
      ctx.lineTo(196, 470)
      ctx.closePath()
    })
    for (const x of [232, 280]) {
      ctx.beginPath()
      ellipse(ctx, x, 432, 11, 15)
      ctx.fillStyle = '#fff4e0'
      ctx.fill()
    }
  }
  // shoes
  shape(ctx, '#f4c430', () => ellipse(ctx, 205, 486, 42, 18))
  shape(ctx, '#f4c430', () => ellipse(ctx, 307, 486, 42, 18))
}

function armWave(ctx: Ctx, side: number, color: string, glove: boolean) {
  const sx = 256 + side * 60
  line(ctx, () => {
    ctx.moveTo(sx, 405)
    ctx.quadraticCurveTo(sx + side * 60, 380, sx + side * 80, 330)
  }, 22, INK)
  line(ctx, () => {
    ctx.moveTo(sx, 405)
    ctx.quadraticCurveTo(sx + side * 60, 380, sx + side * 80, 330)
  }, 12, color)
  if (glove) shape(ctx, '#ffffff', () => ellipse(ctx, sx + side * 84, 318, 24, 22), 5)
}

function mickey(ctx: Ctx) {
  armWave(ctx, -1, '#1c1c1c', true)
  armWave(ctx, 1, '#1c1c1c', true)
  mickeyBody(ctx, false)
  mickeyHead(ctx, false)
}

function minnie(ctx: Ctx) {
  armWave(ctx, -1, '#1c1c1c', true)
  armWave(ctx, 1, '#1c1c1c', true)
  mickeyBody(ctx, true)
  mickeyHead(ctx, true)
}

function elsa(ctx: Ctx) {
  // cape
  shape(ctx, '#bfe6f7', () => {
    ctx.moveTo(200, 230)
    ctx.quadraticCurveTo(120, 380, 110, 490)
    ctx.lineTo(402, 490)
    ctx.quadraticCurveTo(392, 380, 312, 230)
    ctx.closePath()
  }, 5)
  // dress
  shape(ctx, '#5fb8e6', () => poly(ctx, [[215, 250], [297, 250], [350, 490], [162, 490]]))
  shape(ctx, '#8fd3f0', () => poly(ctx, [[222, 255], [290, 255], [300, 340], [212, 340]]), 0)
  // sparkles on dress
  ctx.fillStyle = 'rgba(255,255,255,0.85)'
  for (const [x, y] of [[230, 380], [280, 400], [250, 440], [210, 460], [305, 460]] as const) {
    ctx.beginPath()
    ellipse(ctx, x, y, 4, 4)
    ctx.fill()
  }
  // arms
  line(ctx, () => {
    ctx.moveTo(222, 270)
    ctx.lineTo(170, 330)
  }, 18, '#5fb8e6')
  line(ctx, () => {
    ctx.moveTo(290, 270)
    ctx.quadraticCurveTo(340, 250, 360, 200)
  }, 18, '#5fb8e6')
  // hair back
  shape(ctx, '#f3e3b0', () => ellipse(ctx, 256, 160, 80, 90))
  // neck
  shape(ctx, '#f6d3b8', () => {
    ctx.moveTo(240, 215)
    ctx.lineTo(272, 215)
    ctx.lineTo(272, 255)
    ctx.lineTo(240, 255)
    ctx.closePath()
  }, 0)
  // face
  shape(ctx, '#f6d3b8', () => ellipse(ctx, 256, 165, 58, 66))
  // hair front
  shape(ctx, '#f3e3b0', () => {
    ctx.moveTo(196, 160)
    ctx.quadraticCurveTo(200, 90, 256, 92)
    ctx.quadraticCurveTo(312, 90, 316, 160)
    ctx.quadraticCurveTo(300, 125, 270, 135)
    ctx.quadraticCurveTo(240, 150, 196, 160)
  }, 5)
  // braid over shoulder
  shape(ctx, '#f3e3b0', () => {
    ctx.moveTo(300, 200)
    ctx.quadraticCurveTo(345, 260, 320, 350)
    ctx.quadraticCurveTo(300, 360, 296, 340)
    ctx.quadraticCurveTo(318, 270, 285, 215)
    ctx.closePath()
  }, 5)
  line(ctx, () => {
    ctx.moveTo(312, 240)
    ctx.lineTo(326, 246)
    ctx.moveTo(310, 275)
    ctx.lineTo(326, 280)
    ctx.moveTo(306, 310)
    ctx.lineTo(322, 314)
  }, 3, '#c9b27a')
  eye(ctx, 236, 168, 11, '#3b82c4')
  eye(ctx, 276, 168, 11, '#3b82c4')
  smile(ctx, 256, 196, 12, 3)
  blush(ctx, 222, 188, 7, 'rgba(240,140,150,0.6)')
  blush(ctx, 290, 188, 7, 'rgba(240,140,150,0.6)')
}

function olaf(ctx: Ctx) {
  // hair twigs
  line(ctx, () => {
    ctx.moveTo(240, 80)
    ctx.lineTo(215, 30)
    ctx.moveTo(256, 76)
    ctx.lineTo(262, 22)
    ctx.moveTo(272, 80)
    ctx.lineTo(300, 36)
  }, 6, '#6b4226')
  // arms
  line(ctx, () => {
    ctx.moveTo(190, 290)
    ctx.lineTo(110, 250)
    ctx.moveTo(122, 258)
    ctx.lineTo(100, 230)
    ctx.moveTo(322, 290)
    ctx.lineTo(400, 250)
    ctx.moveTo(390, 258)
    ctx.lineTo(412, 230)
  }, 7, '#6b4226')
  // bottom
  shape(ctx, '#ffffff', () => ellipse(ctx, 256, 400, 105, 90))
  // middle
  shape(ctx, '#ffffff', () => ellipse(ctx, 256, 280, 78, 68))
  // buttons
  for (const y of [262, 296]) {
    ctx.beginPath()
    ellipse(ctx, 256, y, 8, 8)
    ctx.fillStyle = '#2a1a12'
    ctx.fill()
  }
  // head
  shape(ctx, '#ffffff', () => ellipse(ctx, 256, 160, 82, 78))
  // eyes
  dotEye(ctx, 230, 150, 11)
  dotEye(ctx, 282, 150, 11)
  line(ctx, () => {
    ctx.moveTo(214, 128)
    ctx.quadraticCurveTo(230, 120, 244, 128)
    ctx.moveTo(268, 128)
    ctx.quadraticCurveTo(282, 120, 298, 128)
  }, 4)
  // carrot nose
  shape(ctx, '#f28c28', () => poly(ctx, [[256, 162], [330, 176], [256, 186]]), 4)
  // teeth smile
  shape(ctx, '#ffffff', () => {
    ctx.moveTo(214, 196)
    ctx.quadraticCurveTo(256, 240, 298, 196)
    ctx.closePath()
  }, 4)
  line(ctx, () => {
    ctx.moveTo(235, 200)
    ctx.lineTo(235, 214)
    ctx.moveTo(256, 202)
    ctx.lineTo(256, 220)
    ctx.moveTo(277, 200)
    ctx.lineTo(277, 214)
  }, 3)
}

function stitch(ctx: Ctx) {
  // ears
  shape(ctx, '#3f6fc4', () => {
    ctx.moveTo(170, 190)
    ctx.quadraticCurveTo(60, 150, 30, 60)
    ctx.quadraticCurveTo(120, 70, 200, 130)
    ctx.closePath()
  })
  shape(ctx, '#3f6fc4', () => {
    ctx.moveTo(342, 190)
    ctx.quadraticCurveTo(452, 150, 482, 60)
    ctx.quadraticCurveTo(392, 70, 312, 130)
    ctx.closePath()
  })
  shape(ctx, '#d98fb5', () => {
    ctx.moveTo(160, 172)
    ctx.quadraticCurveTo(90, 140, 58, 82)
    ctx.quadraticCurveTo(120, 92, 182, 140)
    ctx.closePath()
  }, 0)
  shape(ctx, '#d98fb5', () => {
    ctx.moveTo(352, 172)
    ctx.quadraticCurveTo(422, 140, 454, 82)
    ctx.quadraticCurveTo(392, 92, 330, 140)
    ctx.closePath()
  }, 0)
  // feet
  shape(ctx, '#3f6fc4', () => ellipse(ctx, 200, 470, 40, 20))
  shape(ctx, '#3f6fc4', () => ellipse(ctx, 312, 470, 40, 20))
  // body
  shape(ctx, '#3f6fc4', () => ellipse(ctx, 256, 390, 95, 85))
  shape(ctx, '#9cc3ea', () => ellipse(ctx, 256, 405, 60, 60), 0)
  // arms
  shape(ctx, '#3f6fc4', () => ellipse(ctx, 160, 390, 26, 46, 0.4))
  shape(ctx, '#3f6fc4', () => ellipse(ctx, 352, 390, 26, 46, -0.4))
  // head
  shape(ctx, '#3f6fc4', () => ellipse(ctx, 256, 230, 140, 115))
  // head tuft
  shape(ctx, '#3f6fc4', () => poly(ctx, [[236, 120], [256, 80], [276, 120]]), 5)
  // eye patches
  shape(ctx, '#2b4f96', () => ellipse(ctx, 196, 225, 42, 50, 0.3), 0)
  shape(ctx, '#2b4f96', () => ellipse(ctx, 316, 225, 42, 50, -0.3), 0)
  eye(ctx, 200, 228, 30, '#15151a')
  eye(ctx, 312, 228, 30, '#15151a')
  // muzzle
  shape(ctx, '#9cc3ea', () => ellipse(ctx, 256, 292, 62, 40), 0)
  shape(ctx, '#1c2a55', () => ellipse(ctx, 256, 272, 20, 13), 3)
  line(ctx, () => {
    ctx.moveTo(220, 305)
    ctx.quadraticCurveTo(256, 330, 292, 305)
  }, 5)
}

function moana(ctx: Ctx) {
  // hair back
  shape(ctx, '#2b1b14', () => {
    ctx.moveTo(170, 170)
    ctx.quadraticCurveTo(150, 40, 256, 40)
    ctx.quadraticCurveTo(362, 40, 342, 170)
    ctx.quadraticCurveTo(380, 300, 350, 380)
    ctx.lineTo(162, 380)
    ctx.quadraticCurveTo(132, 300, 170, 170)
  })
  // legs
  shape(ctx, '#b8744a', () => {
    ctx.moveTo(222, 420)
    ctx.lineTo(246, 420)
    ctx.lineTo(244, 480)
    ctx.lineTo(222, 480)
    ctx.closePath()
  }, 4)
  shape(ctx, '#b8744a', () => {
    ctx.moveTo(266, 420)
    ctx.lineTo(290, 420)
    ctx.lineTo(290, 480)
    ctx.lineTo(268, 480)
    ctx.closePath()
  }, 4)
  // skirt
  shape(ctx, '#efe2c4', () => poly(ctx, [[200, 330], [312, 330], [335, 440], [177, 440]]))
  line(ctx, () => {
    ctx.moveTo(196, 350)
    ctx.lineTo(316, 350)
    ctx.moveTo(210, 400)
    ctx.quadraticCurveTo(256, 415, 302, 400)
  }, 4, '#b5432f')
  // top
  shape(ctx, '#c8432f', () => {
    ctx.moveTo(206, 240)
    ctx.lineTo(306, 240)
    ctx.lineTo(312, 335)
    ctx.lineTo(200, 335)
    ctx.closePath()
  })
  // arms
  line(ctx, () => {
    ctx.moveTo(210, 255)
    ctx.lineTo(170, 330)
    ctx.moveTo(302, 255)
    ctx.quadraticCurveTo(340, 230, 360, 190)
  }, 20, '#b8744a')
  // necklace
  line(ctx, () => {
    ctx.moveTo(226, 238)
    ctx.quadraticCurveTo(256, 270, 286, 238)
  }, 4, '#4f8fa8')
  shape(ctx, '#6fc3d6', () => ellipse(ctx, 256, 262, 9, 11), 3)
  // face
  shape(ctx, '#b8744a', () => ellipse(ctx, 256, 165, 62, 66))
  // hair front
  shape(ctx, '#2b1b14', () => {
    ctx.moveTo(192, 160)
    ctx.quadraticCurveTo(190, 80, 256, 82)
    ctx.quadraticCurveTo(322, 80, 320, 160)
    ctx.quadraticCurveTo(310, 120, 280, 118)
    ctx.quadraticCurveTo(250, 150, 192, 160)
  }, 5)
  // flower
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2
    ctx.beginPath()
    ellipse(ctx, 310 + Math.cos(a) * 11, 118 + Math.sin(a) * 11, 8, 8)
    ctx.fillStyle = '#ffffff'
    ctx.fill()
  }
  ctx.beginPath()
  ellipse(ctx, 310, 118, 5, 5)
  ctx.fillStyle = '#f4c430'
  ctx.fill()
  eye(ctx, 232, 170, 12, '#4a2c1a')
  eye(ctx, 280, 170, 12, '#4a2c1a')
  smile(ctx, 256, 196, 14, 4)
}

const PAINTERS: Record<BuddyId, (ctx: Ctx) => void> = {
  pikachu,
  charmander,
  squirtle,
  bulbasaur,
  jigglypuff,
  eevee,
  psyduck,
  mickey,
  minnie,
  elsa,
  olaf,
  stitch,
  moana,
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

export function pokeballTexture(open: boolean): HTMLCanvasElement {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const cx = 128
  const cy = open ? 150 : 128
  const r = 100
  if (open) {
    // top half lifted
    ctx.save()
    // hinge the lid open around its left edge
    ctx.translate(cx - r, cy - 34)
    ctx.rotate(-0.55)
    ctx.translate(-(cx - r), -cy)
    shape(ctx, '#ee3b3b', () => {
      ctx.arc(cx, cy, r, Math.PI, 0)
      ctx.closePath()
    }, 8)
    ctx.restore()
  }
  shape(ctx, '#fbfbfb', () => {
    ctx.arc(cx, cy, r, 0, Math.PI)
    ctx.closePath()
  }, 8)
  if (!open) {
    shape(ctx, '#ee3b3b', () => {
      ctx.arc(cx, cy, r, Math.PI, 0)
      ctx.closePath()
    }, 8)
  } else {
    // inside glow
    const g = ctx.createRadialGradient(cx, cy - 10, 4, cx, cy, r)
    g.addColorStop(0, 'rgba(255,255,220,0.95)')
    g.addColorStop(1, 'rgba(255,220,120,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, size, size)
  }
  line(ctx, () => {
    ctx.moveTo(cx - r, cy)
    ctx.lineTo(cx - 30, cy)
    ctx.moveTo(cx + 30, cy)
    ctx.lineTo(cx + r, cy)
  }, 12)
  shape(ctx, '#ffffff', () => ellipse(ctx, cx, cy, 28, 28), 10)
  shape(ctx, '#dddddd', () => ellipse(ctx, cx, cy, 12, 12), 5)
  return canvas
}
