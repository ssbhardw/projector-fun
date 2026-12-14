import type { TemplateId } from '../shared/types'

export const DRAW_SIZE = 768

export function paintTemplate(ctx: CanvasRenderingContext2D, template: TemplateId) {
  const size = DRAW_SIZE
  ctx.clearRect(0, 0, size, size)
  ctx.lineWidth = size * 0.045
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.strokeStyle = '#24160f'
  ctx.fillStyle = 'rgba(0,0,0,0)'
  ctx.setLineDash([])
  if (template === 'free') return
  ctx.save()
  ctx.translate(size / 2, size / 2)
  ctx.scale(1.1, 1.1)
  ctx.translate(-size / 2, -size / 2)
  traceTemplate(ctx, template, size)
  ctx.restore()
}

export type Stamp = 'eye' | 'star' | 'heart'

export function drawStamp(ctx: CanvasRenderingContext2D, stamp: Stamp, x: number, y: number, size: number, color: string) {
  ctx.save()
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.lineWidth = Math.max(4, size * 0.08)
  ctx.strokeStyle = '#24160f'
  if (stamp === 'eye') {
    ctx.fillStyle = '#fffdf8'
    ctx.beginPath()
    ctx.ellipse(x, y, size * 0.72, size * 0.48, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = color === '#ffffff' || color === 'rainbow' ? '#4cc9f0' : color
    ctx.beginPath()
    ctx.arc(x, y, size * 0.22, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#24160f'
    ctx.beginPath()
    ctx.arc(x + size * 0.05, y, size * 0.1, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#fff'
    ctx.beginPath()
    ctx.arc(x - size * 0.08, y - size * 0.08, size * 0.06, 0, Math.PI * 2)
    ctx.fill()
  } else if (stamp === 'star') {
    starPath(ctx, x, y, size * 0.7)
    ctx.fillStyle = color === 'rainbow' ? '#ffd166' : color
    ctx.fill()
    ctx.stroke()
  } else {
    heartPath(ctx, x, y, size * 0.7)
    ctx.fillStyle = color === 'rainbow' ? '#ff5d8f' : color
    ctx.fill()
    ctx.stroke()
  }
  ctx.restore()
}

export function exportDrawing(source: HTMLCanvasElement, guide?: HTMLCanvasElement | null): string {
  const merged = document.createElement('canvas')
  merged.width = source.width
  merged.height = source.height
  const mergedCtx = merged.getContext('2d')
  if (!mergedCtx) return source.toDataURL('image/png')
  if (guide) mergedCtx.drawImage(guide, 0, 0)
  mergedCtx.drawImage(source, 0, 0)
  const composed = composeDrawing(merged)
  const limit = 180_000
  let canvas = composed
  for (const max of [512, 384, 280]) {
    const longest = Math.max(canvas.width, canvas.height)
    if (longest > max) {
      const scale = max / longest
      const scaled = document.createElement('canvas')
      scaled.width = Math.max(1, Math.round(canvas.width * scale))
      scaled.height = Math.max(1, Math.round(canvas.height * scale))
      scaled.getContext('2d')?.drawImage(canvas, 0, 0, scaled.width, scaled.height)
      canvas = scaled
    }
    const webp = canvas.toDataURL('image/webp', 0.86)
    if (webp.startsWith('data:image/webp') && webp.length <= limit) return webp
    const png = canvas.toDataURL('image/png')
    if (png.length <= limit) return png
  }
  const fallback = canvas.toDataURL('image/webp', 0.62)
  return fallback.startsWith('data:image/webp') ? fallback : canvas.toDataURL('image/png')
}

function composeDrawing(source: HTMLCanvasElement): HTMLCanvasElement {
  const sourceCtx = source.getContext('2d')
  const blank = document.createElement('canvas')
  blank.width = 64
  blank.height = 64
  if (!sourceCtx) return blank
  const bounds = inkBounds(sourceCtx.getImageData(0, 0, source.width, source.height))
  if (!bounds) return blank
  const crop = document.createElement('canvas')
  crop.width = bounds.w
  crop.height = bounds.h
  crop.getContext('2d')?.drawImage(source, bounds.x, bounds.y, bounds.w, bounds.h, 0, 0, bounds.w, bounds.h)
  const pad = 36
  const out = document.createElement('canvas')
  out.width = bounds.w + pad * 2
  out.height = bounds.h + pad * 2
  const ctx = out.getContext('2d')
  if (!ctx) return crop
  ctx.save()
  ctx.shadowColor = 'rgba(16, 24, 36, 0.38)'
  ctx.shadowBlur = 16
  ctx.shadowOffsetY = 10
  ctx.drawImage(crop, pad, pad)
  ctx.restore()
  ctx.save()
  ctx.shadowColor = '#ffffff'
  ctx.shadowBlur = 0
  for (const radius of [11, 7, 4]) {
    for (let step = 0; step < 14; step += 1) {
      const angle = (step / 14) * Math.PI * 2
      ctx.shadowOffsetX = Math.cos(angle) * radius
      ctx.shadowOffsetY = Math.sin(angle) * radius
      ctx.drawImage(crop, pad, pad)
    }
  }
  ctx.restore()
  ctx.drawImage(crop, pad, pad)
  return out
}

function inkBounds(image: ImageData): { x: number; y: number; w: number; h: number } | null {
  const { width, height, data } = image
  let minX = width
  let minY = height
  let maxX = -1
  let maxY = -1
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (data[(y * width + x) * 4 + 3] < 28) continue
      if (x < minX) minX = x
      if (y < minY) minY = y
      if (x > maxX) maxX = x
      if (y > maxY) maxY = y
    }
  }
  if (maxX < 0) return null
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 }
}

/* ---------- Rich colouring outlines ----------
   Bold outer lines for little hands, plus friendly detail lines (fin rays, scales,
   shell plates, a big eye with a printed shine, gill line). The outline is merged
   into the image that is sent, so the wall creature gets the same detail. */
const INK = '#24160f'

function outline(ctx: CanvasRenderingContext2D, s: number, draw: () => void, width = 0.03) {
  ctx.save()
  ctx.lineWidth = s * width
  ctx.strokeStyle = INK
  ctx.fillStyle = 'rgba(0,0,0,0)'
  ctx.beginPath()
  draw()
  ctx.stroke()
  ctx.restore()
}

function detail(ctx: CanvasRenderingContext2D, s: number, draw: () => void, width = 0.011) {
  outline(ctx, s, draw, width)
}

/** Big friendly eye: white ring, dark pupil, printed shine. */
function bigEye(ctx: CanvasRenderingContext2D, s: number, x: number, y: number, r: number) {
  ctx.save()
  ctx.lineWidth = s * 0.012
  ctx.strokeStyle = INK
  ctx.fillStyle = '#fffdf8'
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = INK
  ctx.beginPath()
  ctx.arc(x + r * 0.12, y, r * 0.55, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.arc(x - r * 0.22, y - r * 0.28, r * 0.24, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(x + r * 0.3, y + r * 0.25, r * 0.1, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

/** Rows of little scale arcs inside a body region (clipped to the body path). */
function scales(
  ctx: CanvasRenderingContext2D,
  s: number,
  clip: () => void,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  step = s * 0.055,
) {
  ctx.save()
  ctx.beginPath()
  clip()
  ctx.clip()
  ctx.lineWidth = s * 0.007
  ctx.strokeStyle = 'rgba(36,22,15,0.75)'
  let row = 0
  for (let y = y0; y <= y1; y += step * 0.62) {
    for (let x = x0 + (row % 2 ? step / 2 : 0); x <= x1; x += step) {
      ctx.beginPath()
      ctx.arc(x, y, step * 0.42, Math.PI * 0.15, Math.PI * 0.85)
      ctx.stroke()
    }
    row += 1
  }
  ctx.restore()
}

function rays(ctx: CanvasRenderingContext2D, s: number, from: [number, number], tips: [number, number][]) {
  detail(ctx, s, () => {
    for (const [tx, ty] of tips) {
      ctx.moveTo(from[0], from[1])
      ctx.lineTo(tx, ty)
    }
  }, 0.008)
}

function traceTemplate(ctx: CanvasRenderingContext2D, template: TemplateId, s: number) {
  const X = (v: number) => s * v
  if (template === 'fish') {
    // tail (behind body)
    const tail = () => {
      ctx.moveTo(X(0.33), X(0.5))
      ctx.quadraticCurveTo(X(0.24), X(0.44), X(0.12), X(0.27))
      ctx.quadraticCurveTo(X(0.17), X(0.5), X(0.12), X(0.73))
      ctx.quadraticCurveTo(X(0.24), X(0.56), X(0.33), X(0.5))
      ctx.closePath()
    }
    outline(ctx, s, tail)
    rays(ctx, s, [X(0.31), X(0.5)], [[X(0.15), X(0.33)], [X(0.17), X(0.5)], [X(0.15), X(0.67)]])
    // dorsal fin
    const dorsal = () => {
      ctx.moveTo(X(0.4), X(0.33))
      ctx.quadraticCurveTo(X(0.5), X(0.15), X(0.66), X(0.2))
      ctx.quadraticCurveTo(X(0.62), X(0.27), X(0.6), X(0.31))
    }
    outline(ctx, s, dorsal)
    rays(ctx, s, [X(0.5), X(0.31)], [[X(0.47), X(0.22)], [X(0.55), X(0.21)], [X(0.62), X(0.23)]])
    // body
    const body = () => {
      ctx.moveTo(X(0.31), X(0.5))
      ctx.bezierCurveTo(X(0.36), X(0.3), X(0.62), X(0.27), X(0.78), X(0.4))
      ctx.quadraticCurveTo(X(0.88), X(0.5), X(0.78), X(0.6))
      ctx.bezierCurveTo(X(0.62), X(0.73), X(0.36), X(0.7), X(0.31), X(0.5))
      ctx.closePath()
    }
    outline(ctx, s, body)
    scales(ctx, s, body, X(0.4), X(0.72), X(0.38), X(0.62))
    // belly fin
    outline(ctx, s, () => {
      ctx.moveTo(X(0.5), X(0.68))
      ctx.quadraticCurveTo(X(0.52), X(0.8), X(0.62), X(0.8))
      ctx.quadraticCurveTo(X(0.6), X(0.72), X(0.6), X(0.69))
    })
    // side (pectoral) fin
    const pec = () => {
      ctx.moveTo(X(0.6), X(0.55))
      ctx.quadraticCurveTo(X(0.52), X(0.66), X(0.44), X(0.64))
      ctx.quadraticCurveTo(X(0.5), X(0.56), X(0.56), X(0.52))
      ctx.closePath()
    }
    outline(ctx, s, pec, 0.018)
    rays(ctx, s, [X(0.58), X(0.54)], [[X(0.47), X(0.63)], [X(0.51), X(0.64)]])
    // gill line
    detail(ctx, s, () => {
      ctx.moveTo(X(0.68), X(0.35))
      ctx.quadraticCurveTo(X(0.63), X(0.5), X(0.68), X(0.65))
    }, 0.013)
    // smile
    detail(ctx, s, () => {
      ctx.moveTo(X(0.83), X(0.53))
      ctx.quadraticCurveTo(X(0.8), X(0.57), X(0.76), X(0.55))
    }, 0.011)
    bigEye(ctx, s, X(0.735), X(0.44), s * 0.05)
  } else if (template === 'shark') {
    const tail = () => {
      ctx.moveTo(X(0.27), X(0.52))
      ctx.quadraticCurveTo(X(0.18), X(0.42), X(0.08), X(0.24))
      ctx.quadraticCurveTo(X(0.12), X(0.46), X(0.1), X(0.5))
      ctx.quadraticCurveTo(X(0.13), X(0.62), X(0.12), X(0.76))
      ctx.quadraticCurveTo(X(0.2), X(0.62), X(0.27), X(0.55))
      ctx.closePath()
    }
    outline(ctx, s, tail)
    // dorsal
    outline(ctx, s, () => {
      ctx.moveTo(X(0.4), X(0.36))
      ctx.quadraticCurveTo(X(0.46), X(0.14), X(0.58), X(0.12))
      ctx.quadraticCurveTo(X(0.52), X(0.24), X(0.55), X(0.34))
    })
    const body = () => {
      ctx.moveTo(X(0.25), X(0.53))
      ctx.bezierCurveTo(X(0.3), X(0.34), X(0.62), X(0.3), X(0.8), X(0.42))
      ctx.quadraticCurveTo(X(0.92), X(0.5), X(0.8), X(0.58))
      ctx.bezierCurveTo(X(0.62), X(0.7), X(0.3), X(0.68), X(0.25), X(0.53))
      ctx.closePath()
    }
    outline(ctx, s, body)
    // side fin
    outline(ctx, s, () => {
      ctx.moveTo(X(0.56), X(0.58))
      ctx.quadraticCurveTo(X(0.5), X(0.76), X(0.4), X(0.8))
      ctx.quadraticCurveTo(X(0.44), X(0.66), X(0.46), X(0.6))
    })
    // belly line
    detail(ctx, s, () => {
      ctx.moveTo(X(0.36), X(0.61))
      ctx.quadraticCurveTo(X(0.58), X(0.66), X(0.78), X(0.57))
    }, 0.009)
    // gill slits
    detail(ctx, s, () => {
      for (const gx of [0.62, 0.65, 0.68]) {
        ctx.moveTo(X(gx), X(0.43))
        ctx.quadraticCurveTo(X(gx - 0.015), X(0.5), X(gx), X(0.57))
      }
    }, 0.009)
    // friendly grin with little teeth
    detail(ctx, s, () => {
      ctx.moveTo(X(0.86), X(0.53))
      ctx.quadraticCurveTo(X(0.8), X(0.6), X(0.72), X(0.57))
      ctx.moveTo(X(0.8), X(0.575))
      ctx.lineTo(X(0.79), X(0.55))
      ctx.moveTo(X(0.765), X(0.58))
      ctx.lineTo(X(0.758), X(0.556))
    }, 0.01)
    bigEye(ctx, s, X(0.75), X(0.45), s * 0.04)
  } else if (template === 'turtle') {
    // flippers
    for (const [fx, fy, rot] of [[0.66, 0.36, -0.6], [0.64, 0.66, 0.7], [0.32, 0.38, -2.5], [0.33, 0.66, 2.5]] as const) {
      ctx.save()
      ctx.translate(X(fx), X(fy))
      ctx.rotate(rot)
      outline(ctx, s, () => {
        ctx.moveTo(0, X(-0.05))
        ctx.quadraticCurveTo(X(0.14), X(-0.06), X(0.16), 0)
        ctx.quadraticCurveTo(X(0.14), X(0.06), 0, X(0.05))
        ctx.closePath()
      })
      ctx.restore()
    }
    // head
    outline(ctx, s, () => {
      ctx.moveTo(X(0.7), X(0.44))
      ctx.bezierCurveTo(X(0.8), X(0.36), X(0.9), X(0.44), X(0.86), X(0.54))
      ctx.quadraticCurveTo(X(0.8), X(0.62), X(0.7), X(0.56))
      ctx.closePath()
    })
    detail(ctx, s, () => {
      ctx.moveTo(X(0.84), X(0.54))
      ctx.quadraticCurveTo(X(0.81), X(0.57), X(0.78), X(0.55))
    }, 0.01)
    bigEye(ctx, s, X(0.8), X(0.47), s * 0.032)
    // shell
    const shell = () => {
      ctx.ellipse(X(0.48), X(0.51), X(0.25), X(0.2), 0, 0, Math.PI * 2)
    }
    outline(ctx, s, shell)
    // shell rim
    detail(ctx, s, () => {
      ctx.ellipse(X(0.48), X(0.51), X(0.215), X(0.165), 0, 0, Math.PI * 2)
    }, 0.009)
    // shell plates
    detail(ctx, s, () => {
      const cx = 0.48, cy = 0.51
      const pts: [number, number][] = []
      for (let i = 0; i < 6; i += 1) {
        const a = -Math.PI / 2 + (i * Math.PI) / 3
        pts.push([cx + Math.cos(a) * 0.09, cy + Math.sin(a) * 0.075])
      }
      ctx.moveTo(X(pts[0][0]), X(pts[0][1]))
      for (const [px, py] of pts.slice(1)) ctx.lineTo(X(px), X(py))
      ctx.closePath()
      for (let i = 0; i < 6; i += 1) {
        const a = -Math.PI / 2 + (i * Math.PI) / 3
        ctx.moveTo(X(pts[i][0]), X(pts[i][1]))
        ctx.lineTo(X(cx + Math.cos(a) * 0.215), X(cy + Math.sin(a) * 0.165))
      }
    }, 0.01)
  } else if (template === 'rocket') {
    // flames
    outline(ctx, s, () => {
      ctx.moveTo(X(0.43), X(0.74))
      ctx.quadraticCurveTo(X(0.4), X(0.86), X(0.5), X(0.94))
      ctx.quadraticCurveTo(X(0.6), X(0.86), X(0.57), X(0.74))
    })
    detail(ctx, s, () => {
      ctx.moveTo(X(0.47), X(0.75))
      ctx.quadraticCurveTo(X(0.46), X(0.82), X(0.5), X(0.86))
      ctx.quadraticCurveTo(X(0.54), X(0.82), X(0.53), X(0.75))
    }, 0.009)
    // fins
    for (const side of [-1, 1]) {
      outline(ctx, s, () => {
        ctx.moveTo(X(0.5 + side * 0.12), X(0.52))
        ctx.quadraticCurveTo(X(0.5 + side * 0.24), X(0.62), X(0.5 + side * 0.25), X(0.76))
        ctx.lineTo(X(0.5 + side * 0.12), X(0.7))
      })
    }
    // body
    outline(ctx, s, () => {
      ctx.moveTo(X(0.38), X(0.34))
      ctx.bezierCurveTo(X(0.38), X(0.12), X(0.62), X(0.12), X(0.62), X(0.34))
      ctx.lineTo(X(0.62), X(0.7))
      ctx.quadraticCurveTo(X(0.62), X(0.75), X(0.57), X(0.75))
      ctx.lineTo(X(0.43), X(0.75))
      ctx.quadraticCurveTo(X(0.38), X(0.75), X(0.38), X(0.7))
      ctx.closePath()
    })
    // nose band
    detail(ctx, s, () => {
      ctx.moveTo(X(0.395), X(0.27))
      ctx.quadraticCurveTo(X(0.5), X(0.31), X(0.605), X(0.27))
    }, 0.011)
    // window
    outline(ctx, s, () => {
      ctx.arc(X(0.5), X(0.43), X(0.065), 0, Math.PI * 2)
    }, 0.016)
    detail(ctx, s, () => {
      ctx.arc(X(0.5), X(0.43), X(0.045), 0, Math.PI * 2)
      ctx.moveTo(X(0.47), X(0.44))
      ctx.lineTo(X(0.5), X(0.4))
    }, 0.007)
    // panel lines + rivets
    detail(ctx, s, () => {
      ctx.moveTo(X(0.4), X(0.6))
      ctx.lineTo(X(0.6), X(0.6))
      for (const rx of [0.43, 0.5, 0.57]) {
        ctx.moveTo(X(rx) + s * 0.006, X(0.66))
        ctx.arc(X(rx), X(0.66), s * 0.006, 0, Math.PI * 2)
      }
    }, 0.008)
  } else if (template === 'ufo') {
    // beam
    detail(ctx, s, () => {
      ctx.moveTo(X(0.4), X(0.62))
      ctx.lineTo(X(0.32), X(0.86))
      ctx.moveTo(X(0.6), X(0.62))
      ctx.lineTo(X(0.68), X(0.86))
      ctx.moveTo(X(0.36), X(0.78))
      ctx.quadraticCurveTo(X(0.5), X(0.82), X(0.64), X(0.78))
    }, 0.009)
    // dome
    outline(ctx, s, () => {
      ctx.moveTo(X(0.36), X(0.48))
      ctx.bezierCurveTo(X(0.36), X(0.24), X(0.64), X(0.24), X(0.64), X(0.48))
    })
    detail(ctx, s, () => {
      ctx.moveTo(X(0.42), X(0.38))
      ctx.quadraticCurveTo(X(0.43), X(0.32), X(0.48), X(0.31))
    }, 0.008)
    // alien face in dome
    bigEye(ctx, s, X(0.455), X(0.42), s * 0.032)
    bigEye(ctx, s, X(0.545), X(0.42), s * 0.032)
    detail(ctx, s, () => {
      ctx.moveTo(X(0.48), X(0.47))
      ctx.quadraticCurveTo(X(0.5), X(0.49), X(0.52), X(0.47))
    }, 0.008)
    // saucer
    outline(ctx, s, () => {
      ctx.ellipse(X(0.5), X(0.54), X(0.32), X(0.1), 0, 0, Math.PI * 2)
    })
    detail(ctx, s, () => {
      ctx.moveTo(X(0.2), X(0.56))
      ctx.quadraticCurveTo(X(0.5), X(0.66), X(0.8), X(0.56))
    }, 0.009)
    for (const lx of [0.28, 0.39, 0.5, 0.61, 0.72]) {
      outline(ctx, s, () => {
        ctx.arc(X(lx), X(0.555 + (0.5 - Math.abs(lx - 0.5)) * 0.04), X(0.02), 0, Math.PI * 2)
      }, 0.009)
    }
  } else if (template === 'planet') {
    // ring back (drawn first, body covers middle)
    outline(ctx, s, () => {
      ctx.ellipse(X(0.5), X(0.54), X(0.4), X(0.1), -0.2, Math.PI, Math.PI * 2)
    })
    const globe = () => {
      ctx.arc(X(0.5), X(0.48), X(0.25), 0, Math.PI * 2)
    }
    ctx.save()
    ctx.fillStyle = '#fffdf8'
    ctx.beginPath()
    globe()
    ctx.fill()
    ctx.restore()
    outline(ctx, s, globe)
    // ring front
    outline(ctx, s, () => {
      ctx.ellipse(X(0.5), X(0.54), X(0.4), X(0.1), -0.2, 0, Math.PI)
    })
    detail(ctx, s, () => {
      ctx.ellipse(X(0.5), X(0.54), X(0.35), X(0.08), -0.2, 0.1, Math.PI - 0.1)
    }, 0.007)
    // bands and craters
    ctx.save()
    ctx.beginPath()
    globe()
    ctx.clip()
    detail(ctx, s, () => {
      ctx.moveTo(X(0.25), X(0.36))
      ctx.quadraticCurveTo(X(0.5), X(0.4), X(0.75), X(0.34))
      ctx.moveTo(X(0.25), X(0.44))
      ctx.quadraticCurveTo(X(0.4), X(0.47), X(0.5), X(0.45))
    }, 0.009)
    for (const [cx, cy, cr] of [[0.36, 0.56, 0.035], [0.62, 0.33, 0.028], [0.64, 0.5, 0.022]] as const) {
      outline(ctx, s, () => {
        ctx.ellipse(X(cx), X(cy), X(cr), X(cr * 0.7), 0, 0, Math.PI * 2)
      }, 0.008)
    }
    ctx.restore()
    // friendly face
    bigEye(ctx, s, X(0.43), X(0.47), s * 0.036)
    bigEye(ctx, s, X(0.57), X(0.47), s * 0.036)
    detail(ctx, s, () => {
      ctx.moveTo(X(0.45), X(0.55))
      ctx.quadraticCurveTo(X(0.5), X(0.6), X(0.55), X(0.55))
    }, 0.011)
  } else if (template === 'dino') {
    // tail
    const tail = () => {
      ctx.moveTo(X(0.3), X(0.52))
      ctx.quadraticCurveTo(X(0.14), X(0.5), X(0.06), X(0.38))
      ctx.quadraticCurveTo(X(0.14), X(0.64), X(0.32), X(0.68))
    }
    outline(ctx, s, tail)
    // legs
    for (const lx of [0.38, 0.56]) {
      outline(ctx, s, () => {
        ctx.moveTo(X(lx), X(0.66))
        ctx.lineTo(X(lx - 0.01), X(0.82))
        ctx.quadraticCurveTo(X(lx + 0.02), X(0.86), X(lx + 0.07), X(0.83))
        ctx.lineTo(X(lx + 0.07), X(0.68))
      })
      detail(ctx, s, () => {
        ctx.moveTo(X(lx + 0.025), X(0.835))
        ctx.lineTo(X(lx + 0.025), X(0.8))
        ctx.moveTo(X(lx + 0.045), X(0.84))
        ctx.lineTo(X(lx + 0.045), X(0.805))
      }, 0.007)
    }
    // body
    const body = () => {
      ctx.moveTo(X(0.26), X(0.58))
      ctx.bezierCurveTo(X(0.26), X(0.4), X(0.62), X(0.38), X(0.66), X(0.5))
      ctx.quadraticCurveTo(X(0.72), X(0.7), X(0.5), X(0.74))
      ctx.quadraticCurveTo(X(0.28), X(0.76), X(0.26), X(0.58))
      ctx.closePath()
    }
    outline(ctx, s, body)
    // back plates
    for (const [px, py, k] of [[0.32, 0.46, 0.8], [0.42, 0.42, 1], [0.52, 0.42, 1], [0.61, 0.44, 0.85]] as const) {
      outline(ctx, s, () => {
        ctx.moveTo(X(px - 0.035 * k), X(py + 0.02))
        ctx.quadraticCurveTo(X(px), X(py - 0.1 * k), X(px + 0.035 * k), X(py + 0.02))
      }, 0.02)
    }
    // neck + head
    outline(ctx, s, () => {
      ctx.moveTo(X(0.62), X(0.5))
      ctx.quadraticCurveTo(X(0.66), X(0.3), X(0.74), X(0.24))
      ctx.quadraticCurveTo(X(0.86), X(0.16), X(0.94), X(0.26))
      ctx.quadraticCurveTo(X(0.97), X(0.32), X(0.9), X(0.36))
      ctx.quadraticCurveTo(X(0.8), X(0.4), X(0.74), X(0.46))
      ctx.quadraticCurveTo(X(0.7), X(0.56), X(0.64), X(0.62))
    })
    // little arm
    outline(ctx, s, () => {
      ctx.moveTo(X(0.62), X(0.58))
      ctx.quadraticCurveTo(X(0.7), X(0.6), X(0.7), X(0.66))
    }, 0.02)
    // belly line
    detail(ctx, s, () => {
      ctx.moveTo(X(0.34), X(0.68))
      ctx.quadraticCurveTo(X(0.48), X(0.72), X(0.62), X(0.67))
    }, 0.009)
    // spots
    for (const [cx, cy, cr] of [[0.4, 0.56, 0.025], [0.5, 0.52, 0.02], [0.47, 0.62, 0.022]] as const) {
      detail(ctx, s, () => {
        ctx.arc(X(cx), X(cy), X(cr), 0, Math.PI * 2)
      }, 0.008)
    }
    detail(ctx, s, () => {
      ctx.moveTo(X(0.92), X(0.31))
      ctx.quadraticCurveTo(X(0.88), X(0.34), X(0.84), X(0.32))
      ctx.moveTo(X(0.92), X(0.27))
      ctx.lineTo(X(0.925), X(0.275))
    }, 0.009)
    bigEye(ctx, s, X(0.83), X(0.27), s * 0.036)
  } else if (template === 'pip') {
    // tail feathers
    outline(ctx, s, () => {
      ctx.ellipse(X(0.77), X(0.52), X(0.09), X(0.035), -0.45, 0, Math.PI * 2)
      ctx.moveTo(X(0.86), X(0.62))
      ctx.ellipse(X(0.78), X(0.62), X(0.09), X(0.035), 0.35, 0, Math.PI * 2)
    }, 0.02)
    detail(ctx, s, () => {
      ctx.moveTo(X(0.44), X(0.8))
      ctx.lineTo(X(0.43), X(0.88))
      ctx.moveTo(X(0.56), X(0.8))
      ctx.lineTo(X(0.57), X(0.88))
    }, 0.014)
    outline(ctx, s, () => {
      ctx.ellipse(X(0.5), X(0.54), X(0.25), X(0.27), 0, 0, Math.PI * 2)
    })
    // small feather tuft
    outline(ctx, s, () => {
      ctx.moveTo(X(0.44), X(0.28))
      ctx.quadraticCurveTo(X(0.42), X(0.21), X(0.46), X(0.18))
      ctx.quadraticCurveTo(X(0.46), X(0.22), X(0.49), X(0.26))
      ctx.quadraticCurveTo(X(0.51), X(0.19), X(0.57), X(0.18))
      ctx.quadraticCurveTo(X(0.53), X(0.22), X(0.53), X(0.27))
    }, 0.016)
    outline(ctx, s, () => {
      ctx.ellipse(X(0.25), X(0.57), X(0.05), X(0.11), 0.3, 0, Math.PI * 2)
      ctx.moveTo(X(0.8), X(0.57))
      ctx.ellipse(X(0.75), X(0.57), X(0.05), X(0.11), -0.3, 0, Math.PI * 2)
    }, 0.018)
    detail(ctx, s, () => {
      ctx.ellipse(X(0.5), X(0.63), X(0.14), X(0.13), 0, 0, Math.PI * 2)
    })
    bigEye(ctx, s, X(0.41), X(0.48), s * 0.034)
    bigEye(ctx, s, X(0.59), X(0.48), s * 0.034)
    outline(ctx, s, () => {
      ctx.moveTo(X(0.46), X(0.54))
      ctx.lineTo(X(0.54), X(0.54))
      ctx.lineTo(X(0.5), X(0.59))
      ctx.closePath()
    }, 0.012)
  } else if (template === 'fern') {
    outline(ctx, s, () => {
      ctx.moveTo(X(0.64), X(0.76))
      ctx.quadraticCurveTo(X(0.86), X(0.76), X(0.88), X(0.56))
      ctx.quadraticCurveTo(X(0.89), X(0.46), X(0.82), X(0.44))
      ctx.quadraticCurveTo(X(0.82), X(0.6), X(0.64), X(0.66))
    }, 0.02)
    outline(ctx, s, () => {
      ctx.moveTo(X(0.4), X(0.3))
      ctx.quadraticCurveTo(X(0.26), X(0.18), X(0.3), X(0.04))
      ctx.quadraticCurveTo(X(0.44), X(0.12), X(0.45), X(0.28))
    }, 0.02)
    outline(ctx, s, () => {
      ctx.moveTo(X(0.56), X(0.28))
      ctx.quadraticCurveTo(X(0.58), X(0.12), X(0.72), X(0.04))
      ctx.quadraticCurveTo(X(0.75), X(0.18), X(0.61), X(0.3))
    }, 0.02)
    detail(ctx, s, () => {
      ctx.moveTo(X(0.4), X(0.27))
      ctx.lineTo(X(0.33), X(0.1))
      ctx.moveTo(X(0.61), X(0.27))
      ctx.lineTo(X(0.69), X(0.1))
    }, 0.009)
    outline(ctx, s, () => {
      ctx.ellipse(X(0.4), X(0.86), X(0.08), X(0.035), 0, 0, Math.PI * 2)
      ctx.moveTo(X(0.68), X(0.86))
      ctx.ellipse(X(0.6), X(0.86), X(0.08), X(0.035), 0, 0, Math.PI * 2)
    }, 0.02)
    outline(ctx, s, () => {
      ctx.ellipse(X(0.5), X(0.68), X(0.18), X(0.18), 0, 0, Math.PI * 2)
    })
    detail(ctx, s, () => {
      ctx.ellipse(X(0.5), X(0.71), X(0.1), X(0.11), 0, 0, Math.PI * 2)
    })
    outline(ctx, s, () => {
      ctx.ellipse(X(0.5), X(0.42), X(0.22), X(0.17), 0, 0, Math.PI * 2)
    })
    detail(ctx, s, () => {
      ctx.moveTo(X(0.46), X(0.27))
      ctx.quadraticCurveTo(X(0.47), X(0.31), X(0.45), X(0.34))
      ctx.moveTo(X(0.54), X(0.27))
      ctx.quadraticCurveTo(X(0.53), X(0.31), X(0.55), X(0.34))
    }, 0.012)
    detail(ctx, s, () => {
      ctx.ellipse(X(0.5), X(0.49), X(0.09), X(0.055), 0, 0, Math.PI * 2)
    })
    bigEye(ctx, s, X(0.41), X(0.41), s * 0.034)
    bigEye(ctx, s, X(0.59), X(0.41), s * 0.034)
    outline(ctx, s, () => {
      ctx.moveTo(X(0.48), X(0.465))
      ctx.lineTo(X(0.52), X(0.465))
      ctx.lineTo(X(0.5), X(0.49))
      ctx.closePath()
    }, 0.008)
    detail(ctx, s, () => {
      ctx.moveTo(X(0.47), X(0.51))
      ctx.quadraticCurveTo(X(0.5), X(0.535), X(0.53), X(0.51))
    }, 0.009)
  } else if (template === 'nimbus') {
    detail(ctx, s, () => {
      for (const x of [0.38, 0.46, 0.54, 0.62]) {
        ctx.moveTo(X(x), X(0.72))
        ctx.lineTo(X(x - 0.01), X(0.84))
      }
    }, 0.018)
    outline(ctx, s, () => {
      for (const x of [0.37, 0.45, 0.53, 0.61]) {
        ctx.moveTo(X(x + 0.012), X(0.855))
        ctx.ellipse(X(x - 0.01), X(0.855), X(0.022), X(0.016), 0, 0, Math.PI * 2)
      }
    }, 0.01)
    outline(ctx, s, () => {
      ctx.moveTo(X(0.2), X(0.62))
      ctx.arc(X(0.22), X(0.54), X(0.1), Math.PI * 0.5, Math.PI * 1.5)
      ctx.arc(X(0.34), X(0.38), X(0.12), Math.PI * 1.05, Math.PI * 1.75)
      ctx.arc(X(0.5), X(0.33), X(0.14), Math.PI * 1.1, Math.PI * 1.9)
      ctx.arc(X(0.66), X(0.39), X(0.12), Math.PI * 1.25, Math.PI * 2.0)
      ctx.arc(X(0.78), X(0.54), X(0.1), Math.PI * 1.5, Math.PI * 0.5)
      ctx.quadraticCurveTo(X(0.74), X(0.72), X(0.5), X(0.73))
      ctx.quadraticCurveTo(X(0.26), X(0.72), X(0.2), X(0.62))
      ctx.closePath()
    })
    detail(ctx, s, () => {
      ctx.ellipse(X(0.5), X(0.54), X(0.14), X(0.11), 0, 0, Math.PI * 2)
    })
    detail(ctx, s, () => {
      ctx.moveTo(X(0.42), X(0.53))
      ctx.quadraticCurveTo(X(0.45), X(0.565), X(0.48), X(0.53))
      ctx.moveTo(X(0.52), X(0.53))
      ctx.quadraticCurveTo(X(0.55), X(0.565), X(0.58), X(0.53))
    }, 0.012)
    detail(ctx, s, () => {
      ctx.moveTo(X(0.47), X(0.59))
      ctx.quadraticCurveTo(X(0.5), X(0.615), X(0.53), X(0.59))
    }, 0.009)
    detail(ctx, s, () => starPath(ctx, X(0.84), X(0.24), X(0.05)), 0.012)
  } else if (template === 'pebble') {
    outline(ctx, s, () => {
      ctx.ellipse(X(0.32), X(0.8), X(0.07), X(0.045), 0, 0, Math.PI * 2)
      ctx.moveTo(X(0.75), X(0.8))
      ctx.ellipse(X(0.68), X(0.8), X(0.07), X(0.045), 0, 0, Math.PI * 2)
    }, 0.018)
    outline(ctx, s, () => {
      ctx.moveTo(X(0.22), X(0.68))
      ctx.lineTo(X(0.12), X(0.71))
      ctx.lineTo(X(0.22), X(0.75))
    }, 0.014)
    outline(ctx, s, () => {
      ctx.moveTo(X(0.18), X(0.7))
      ctx.bezierCurveTo(X(0.18), X(0.32), X(0.82), X(0.32), X(0.82), X(0.7))
      ctx.closePath()
    })
    detail(ctx, s, () => {
      ctx.moveTo(X(0.19), X(0.7))
      ctx.lineTo(X(0.81), X(0.7))
      ctx.moveTo(X(0.345), X(0.64))
      ctx.arc(X(0.33), X(0.64), X(0.012), 0, Math.PI * 2)
      ctx.moveTo(X(0.665), X(0.62))
      ctx.arc(X(0.65), X(0.62), X(0.012), 0, Math.PI * 2)
    }, 0.012)
    detail(ctx, s, () => {
      ctx.moveTo(X(0.5), X(0.36))
      ctx.lineTo(X(0.5), X(0.28))
    }, 0.012)
    outline(ctx, s, () => {
      for (let i = 0; i < 5; i += 1) {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / 5
        const px = X(0.5 + Math.cos(a) * 0.045)
        const py = X(0.21 + Math.sin(a) * 0.045)
        ctx.moveTo(px + X(0.032), py)
        ctx.arc(px, py, X(0.032), 0, Math.PI * 2)
      }
    }, 0.012)
    detail(ctx, s, () => {
      ctx.arc(X(0.5), X(0.21), X(0.018), 0, Math.PI * 2)
    }, 0.01)
    outline(ctx, s, () => {
      ctx.ellipse(X(0.5), X(0.78), X(0.12), X(0.09), 0, 0, Math.PI * 2)
    })
    bigEye(ctx, s, X(0.455), X(0.765), s * 0.022)
    bigEye(ctx, s, X(0.545), X(0.765), s * 0.022)
    detail(ctx, s, () => {
      ctx.moveTo(X(0.475), X(0.81))
      ctx.quadraticCurveTo(X(0.5), X(0.835), X(0.525), X(0.81))
    }, 0.009)
  } else if (template === 'bramble') {
    outline(ctx, s, () => {
      ctx.moveTo(X(0.64), X(0.8))
      ctx.quadraticCurveTo(X(0.86), X(0.82), X(0.86), X(0.66))
    }, 0.024)
    outline(ctx, s, () => {
      ctx.ellipse(X(0.87), X(0.62), X(0.03), X(0.05), 0.6, 0, Math.PI * 2)
    }, 0.014)
    outline(ctx, s, () => {
      ctx.moveTo(X(0.32), X(0.56))
      ctx.quadraticCurveTo(X(0.14), X(0.4), X(0.12), X(0.56))
      ctx.quadraticCurveTo(X(0.2), X(0.54), X(0.22), X(0.62))
      ctx.quadraticCurveTo(X(0.26), X(0.58), X(0.33), X(0.64))
    }, 0.018)
    outline(ctx, s, () => {
      ctx.moveTo(X(0.68), X(0.56))
      ctx.quadraticCurveTo(X(0.86), X(0.4), X(0.88), X(0.56))
      ctx.quadraticCurveTo(X(0.8), X(0.54), X(0.78), X(0.62))
      ctx.quadraticCurveTo(X(0.74), X(0.58), X(0.67), X(0.64))
    }, 0.018)
    outline(ctx, s, () => {
      ctx.ellipse(X(0.4), X(0.87), X(0.075), X(0.035), 0, 0, Math.PI * 2)
      ctx.moveTo(X(0.675), X(0.87))
      ctx.ellipse(X(0.6), X(0.87), X(0.075), X(0.035), 0, 0, Math.PI * 2)
    }, 0.02)
    outline(ctx, s, () => {
      ctx.ellipse(X(0.5), X(0.7), X(0.19), X(0.17), 0, 0, Math.PI * 2)
    })
    detail(ctx, s, () => {
      ctx.ellipse(X(0.5), X(0.72), X(0.11), X(0.11), 0, 0, Math.PI * 2)
    })
    outline(ctx, s, () => {
      ctx.moveTo(X(0.39), X(0.26))
      ctx.quadraticCurveTo(X(0.35), X(0.16), X(0.38), X(0.1))
      ctx.quadraticCurveTo(X(0.43), X(0.17), X(0.44), X(0.24))
    }, 0.014)
    outline(ctx, s, () => {
      ctx.moveTo(X(0.61), X(0.26))
      ctx.quadraticCurveTo(X(0.65), X(0.16), X(0.62), X(0.1))
      ctx.quadraticCurveTo(X(0.57), X(0.17), X(0.56), X(0.24))
    }, 0.014)
    outline(ctx, s, () => {
      ctx.ellipse(X(0.5), X(0.38), X(0.21), X(0.17), 0, 0, Math.PI * 2)
    })
    detail(ctx, s, () => {
      ctx.ellipse(X(0.5), X(0.46), X(0.09), X(0.055), 0, 0, Math.PI * 2)
    })
    bigEye(ctx, s, X(0.42), X(0.36), s * 0.038)
    bigEye(ctx, s, X(0.58), X(0.36), s * 0.038)
    detail(ctx, s, () => {
      ctx.moveTo(X(0.46), X(0.485))
      ctx.quadraticCurveTo(X(0.5), X(0.515), X(0.54), X(0.485))
    }, 0.01)
  } else if (template === 'rosalind') {
    outline(ctx, s, () => {
      ctx.ellipse(X(0.5), X(0.32), X(0.2), X(0.2), 0, 0, Math.PI * 2)
    })
    outline(ctx, s, () => {
      ctx.moveTo(X(0.43), X(0.52))
      ctx.lineTo(X(0.57), X(0.52))
      ctx.quadraticCurveTo(X(0.7), X(0.72), X(0.74), X(0.9))
      ctx.lineTo(X(0.26), X(0.9))
      ctx.quadraticCurveTo(X(0.3), X(0.72), X(0.43), X(0.52))
      ctx.closePath()
    })
    detail(ctx, s, () => {
      ctx.moveTo(X(0.28), X(0.85))
      ctx.quadraticCurveTo(X(0.5), X(0.82), X(0.72), X(0.85))
    })
    outline(ctx, s, () => {
      ctx.moveTo(X(0.43), X(0.55))
      ctx.quadraticCurveTo(X(0.34), X(0.62), X(0.32), X(0.7))
    }, 0.02)
    outline(ctx, s, () => {
      ctx.moveTo(X(0.57), X(0.55))
      ctx.quadraticCurveTo(X(0.67), X(0.6), X(0.7), X(0.53))
    }, 0.02)
    outline(ctx, s, () => {
      ctx.ellipse(X(0.5), X(0.33), X(0.12), X(0.125), 0, 0, Math.PI * 2)
    }, 0.02)
    outline(ctx, s, () => {
      for (const [x, y] of [[0.37, 0.27], [0.38, 0.37], [0.63, 0.27], [0.62, 0.37], [0.43, 0.17], [0.57, 0.17]] as const) {
        ctx.moveTo(X(x + 0.045), X(y))
        ctx.arc(X(x), X(y), X(0.045), 0, Math.PI * 2)
      }
    }, 0.012)
    detail(ctx, s, () => {
      for (const [x, y] of [[0.42, 0.15], [0.5, 0.12], [0.58, 0.15]] as const) {
        for (let i = 0; i < 5; i += 1) {
          const a = (i * Math.PI * 2) / 5
          ctx.moveTo(X(x + Math.cos(a) * 0.018) + X(0.014), X(y + Math.sin(a) * 0.018))
          ctx.arc(X(x + Math.cos(a) * 0.018), X(y + Math.sin(a) * 0.018), X(0.014), 0, Math.PI * 2)
        }
      }
    }, 0.008)
    bigEye(ctx, s, X(0.455), X(0.33), s * 0.024)
    bigEye(ctx, s, X(0.545), X(0.33), s * 0.024)
    detail(ctx, s, () => {
      ctx.moveTo(X(0.47), X(0.38))
      ctx.quadraticCurveTo(X(0.5), X(0.405), X(0.53), X(0.38))
    }, 0.01)
  } else if (template === 'castle') {

    const tower = (x: number, w: number, top: number, roof: number) => {
      ctx.moveTo(X(x), X(0.86))
      ctx.lineTo(X(x), X(top))
      ctx.lineTo(X(x + w / 2), X(top - roof))
      ctx.lineTo(X(x + w), X(top))
      ctx.lineTo(X(x + w), X(0.86))
    }
    outline(ctx, s, () => {
      tower(0.12, 0.14, 0.42, 0.14)
      ctx.moveTo(X(0.74), X(0.86))
      tower(0.74, 0.14, 0.42, 0.14)
    }, 0.022)
    outline(ctx, s, () => {
      ctx.moveTo(X(0.26), X(0.86))
      ctx.lineTo(X(0.26), X(0.5))
      ctx.lineTo(X(0.74), X(0.5))
      ctx.lineTo(X(0.74), X(0.86))
    }, 0.022)
    outline(ctx, s, () => tower(0.4, 0.2, 0.3, 0.16), 0.022)
    // flags
    detail(ctx, s, () => {
      ctx.moveTo(X(0.5), X(0.14))
      ctx.lineTo(X(0.5), X(0.06))
      ctx.lineTo(X(0.58), X(0.09))
      ctx.lineTo(X(0.5), X(0.12))
      ctx.moveTo(X(0.19), X(0.28))
      ctx.lineTo(X(0.19), X(0.21))
      ctx.lineTo(X(0.25), X(0.24))
      ctx.lineTo(X(0.19), X(0.27))
      ctx.moveTo(X(0.81), X(0.28))
      ctx.lineTo(X(0.81), X(0.21))
      ctx.lineTo(X(0.87), X(0.24))
      ctx.lineTo(X(0.81), X(0.27))
    }, 0.009)
    // gate
    outline(ctx, s, () => {
      ctx.moveTo(X(0.43), X(0.86))
      ctx.lineTo(X(0.43), X(0.72))
      ctx.arc(X(0.5), X(0.72), X(0.07), Math.PI, 0)
      ctx.lineTo(X(0.57), X(0.86))
    }, 0.018)
    // windows
    detail(ctx, s, () => {
      for (const [x, y] of [[0.19, 0.56], [0.81, 0.56], [0.5, 0.4], [0.33, 0.6], [0.67, 0.6]] as const) {
        ctx.moveTo(X(x - 0.022), X(y + 0.05))
        ctx.lineTo(X(x - 0.022), X(y))
        ctx.arc(X(x), X(y), X(0.022), Math.PI, 0)
        ctx.lineTo(X(x + 0.022), X(y + 0.05))
        ctx.closePath()
      }
    }, 0.009)
    // ground line
    outline(ctx, s, () => {
      ctx.moveTo(X(0.06), X(0.86))
      ctx.lineTo(X(0.94), X(0.86))
    }, 0.02)
  } else if (template === 'crown') {
    outline(ctx, s, () => {
      ctx.moveTo(X(0.16), X(0.7))
      ctx.lineTo(X(0.12), X(0.3))
      ctx.lineTo(X(0.31), X(0.48))
      ctx.lineTo(X(0.5), X(0.2))
      ctx.lineTo(X(0.69), X(0.48))
      ctx.lineTo(X(0.88), X(0.3))
      ctx.lineTo(X(0.84), X(0.7))
      ctx.closePath()
    }, 0.028)
    outline(ctx, s, () => {
      ctx.moveTo(X(0.15), X(0.7))
      ctx.lineTo(X(0.85), X(0.7))
      ctx.lineTo(X(0.85), X(0.8))
      ctx.lineTo(X(0.15), X(0.8))
      ctx.closePath()
    }, 0.022)
    // jewels
    outline(ctx, s, () => {
      ctx.arc(X(0.12), X(0.28), X(0.035), 0, Math.PI * 2)
      ctx.moveTo(X(0.535), X(0.18))
      ctx.arc(X(0.5), X(0.18), X(0.035), 0, Math.PI * 2)
      ctx.moveTo(X(0.915), X(0.28))
      ctx.arc(X(0.88), X(0.28), X(0.035), 0, Math.PI * 2)
    }, 0.012)
    detail(ctx, s, () => {
      ctx.moveTo(X(0.5), X(0.44))
      ctx.lineTo(X(0.56), X(0.52))
      ctx.lineTo(X(0.5), X(0.6))
      ctx.lineTo(X(0.44), X(0.52))
      ctx.closePath()
      ctx.moveTo(X(0.33), X(0.75))
      ctx.arc(X(0.3), X(0.75), X(0.025), 0, Math.PI * 2)
      ctx.moveTo(X(0.73), X(0.75))
      ctx.arc(X(0.7), X(0.75), X(0.025), 0, Math.PI * 2)
    }, 0.01)
  } else {
    // bunny critter
    for (const [ex, tilt] of [[0.4, -0.15], [0.6, 0.15]] as const) {
      ctx.save()
      ctx.translate(X(ex), X(0.3))
      ctx.rotate(tilt)
      outline(ctx, s, () => {
        ctx.ellipse(0, 0, X(0.055), X(0.17), 0, 0, Math.PI * 2)
      })
      detail(ctx, s, () => {
        ctx.ellipse(0, X(0.01), X(0.025), X(0.12), 0, 0, Math.PI * 2)
      }, 0.009)
      ctx.restore()
    }
    // feet
    for (const fx of [0.36, 0.64]) {
      outline(ctx, s, () => {
        ctx.ellipse(X(fx), X(0.8), X(0.08), X(0.045), 0, 0, Math.PI * 2)
      })
    }
    // body
    outline(ctx, s, () => {
      ctx.ellipse(X(0.5), X(0.66), X(0.19), X(0.15), 0, 0, Math.PI * 2)
    })
    detail(ctx, s, () => {
      ctx.ellipse(X(0.5), X(0.67), X(0.1), X(0.09), 0, 0, Math.PI * 2)
    }, 0.009)
    // head
    outline(ctx, s, () => {
      ctx.ellipse(X(0.5), X(0.46), X(0.22), X(0.18), 0, 0, Math.PI * 2)
    })
    bigEye(ctx, s, X(0.42), X(0.44), s * 0.04)
    bigEye(ctx, s, X(0.58), X(0.44), s * 0.04)
    // nose + mouth
    ctx.save()
    ctx.fillStyle = '#ff8fab'
    ctx.strokeStyle = INK
    ctx.lineWidth = s * 0.008
    ctx.beginPath()
    ctx.moveTo(X(0.48), X(0.51))
    ctx.lineTo(X(0.52), X(0.51))
    ctx.lineTo(X(0.5), X(0.535))
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    ctx.restore()
    detail(ctx, s, () => {
      ctx.moveTo(X(0.5), X(0.535))
      ctx.lineTo(X(0.5), X(0.55))
      ctx.moveTo(X(0.46), X(0.55))
      ctx.quadraticCurveTo(X(0.5), X(0.585), X(0.54), X(0.55))
    }, 0.009)
    // cheeks
    for (const cx of [0.35, 0.65]) {
      detail(ctx, s, () => {
        ctx.ellipse(X(cx), X(0.51), X(0.03), X(0.02), 0, 0, Math.PI * 2)
      }, 0.007)
    }
    // whiskers
    detail(ctx, s, () => {
      ctx.moveTo(X(0.44), X(0.53)); ctx.lineTo(X(0.3), X(0.51))
      ctx.moveTo(X(0.44), X(0.55)); ctx.lineTo(X(0.31), X(0.57))
      ctx.moveTo(X(0.56), X(0.53)); ctx.lineTo(X(0.7), X(0.51))
      ctx.moveTo(X(0.56), X(0.55)); ctx.lineTo(X(0.69), X(0.57))
    }, 0.006)
  }
}

function starPath(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) {
  ctx.beginPath()
  for (let i = 0; i < 5; i += 1) {
    const outer = -Math.PI / 2 + (i * 2 * Math.PI) / 5
    const inner = outer + Math.PI / 5
    ctx.lineTo(x + Math.cos(outer) * radius, y + Math.sin(outer) * radius)
    ctx.lineTo(x + Math.cos(inner) * radius * 0.45, y + Math.sin(inner) * radius * 0.45)
  }
  ctx.closePath()
}

function heartPath(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.beginPath()
  ctx.moveTo(x, y + size * 0.35)
  ctx.bezierCurveTo(x - size, y - size * 0.4, x - size * 0.2, y - size, x, y - size * 0.35)
  ctx.bezierCurveTo(x + size * 0.2, y - size, x + size, y - size * 0.4, x, y + size * 0.35)
  ctx.closePath()
}
