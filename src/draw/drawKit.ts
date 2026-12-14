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
  ctx.scale(1.34, 1.34)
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

function traceTemplate(ctx: CanvasRenderingContext2D, template: TemplateId, s: number) {
  ctx.beginPath()
  if (template === 'fish') {
    ctx.ellipse(s * 0.56, s * 0.5, s * 0.24, s * 0.15, 0, 0, Math.PI * 2)
    ctx.moveTo(s * 0.34, s * 0.5)
    ctx.lineTo(s * 0.16, s * 0.34)
    ctx.lineTo(s * 0.16, s * 0.66)
    ctx.closePath()
    ctx.moveTo(s * 0.58, s * 0.36)
    ctx.lineTo(s * 0.5, s * 0.24)
    ctx.lineTo(s * 0.66, s * 0.38)
  } else if (template === 'turtle') {
    ctx.ellipse(s * 0.5, s * 0.52, s * 0.22, s * 0.16, 0, 0, Math.PI * 2)
    ctx.moveTo(s * 0.74, s * 0.48)
    ctx.ellipse(s * 0.74, s * 0.48, s * 0.08, s * 0.06, 0, 0, Math.PI * 2)
    ctx.rect(s * 0.28, s * 0.62, s * 0.12, s * 0.06)
    ctx.rect(s * 0.52, s * 0.64, s * 0.12, s * 0.06)
  } else if (template === 'shark') {
    ctx.ellipse(s * 0.55, s * 0.52, s * 0.3, s * 0.12, 0, 0, Math.PI * 2)
    ctx.moveTo(s * 0.28, s * 0.52)
    ctx.lineTo(s * 0.1, s * 0.36)
    ctx.lineTo(s * 0.1, s * 0.68)
    ctx.closePath()
    ctx.moveTo(s * 0.52, s * 0.4)
    ctx.lineTo(s * 0.46, s * 0.22)
    ctx.lineTo(s * 0.62, s * 0.42)
  } else if (template === 'rocket') {
    ctx.rect(s * 0.38, s * 0.28, s * 0.24, s * 0.4)
    ctx.moveTo(s * 0.38, s * 0.28)
    ctx.lineTo(s * 0.5, s * 0.1)
    ctx.lineTo(s * 0.62, s * 0.28)
    ctx.moveTo(s * 0.38, s * 0.58)
    ctx.lineTo(s * 0.26, s * 0.72)
    ctx.lineTo(s * 0.38, s * 0.66)
    ctx.moveTo(s * 0.62, s * 0.58)
    ctx.lineTo(s * 0.74, s * 0.72)
    ctx.lineTo(s * 0.62, s * 0.66)
    ctx.moveTo(s * 0.5, s * 0.42)
    ctx.arc(s * 0.5, s * 0.42, s * 0.05, 0, Math.PI * 2)
  } else if (template === 'ufo') {
    ctx.ellipse(s * 0.5, s * 0.56, s * 0.28, s * 0.1, 0, 0, Math.PI * 2)
    ctx.moveTo(s * 0.62, s * 0.52)
    ctx.arc(s * 0.5, s * 0.52, s * 0.12, Math.PI, 0)
  } else if (template === 'planet') {
    ctx.arc(s * 0.5, s * 0.5, s * 0.24, 0, Math.PI * 2)
    ctx.moveTo(s * 0.18, s * 0.56)
    ctx.ellipse(s * 0.5, s * 0.56, s * 0.34, s * 0.08, -0.2, 0, Math.PI * 2)
  } else if (template === 'dino') {
    ctx.ellipse(s * 0.48, s * 0.58, s * 0.2, s * 0.14, 0, 0, Math.PI * 2)
    ctx.moveTo(s * 0.66, s * 0.5)
    ctx.quadraticCurveTo(s * 0.78, s * 0.28, s * 0.84, s * 0.36)
    ctx.quadraticCurveTo(s * 0.9, s * 0.48, s * 0.7, s * 0.56)
    ctx.moveTo(s * 0.3, s * 0.58)
    ctx.quadraticCurveTo(s * 0.12, s * 0.5, s * 0.16, s * 0.7)
    ctx.moveTo(s * 0.4, s * 0.7)
    ctx.lineTo(s * 0.38, s * 0.84)
    ctx.moveTo(s * 0.56, s * 0.7)
    ctx.lineTo(s * 0.58, s * 0.84)
  } else {
    ctx.arc(s * 0.5, s * 0.54, s * 0.2, 0, Math.PI * 2)
    ctx.moveTo(s * 0.38, s * 0.28)
    ctx.lineTo(s * 0.34, s * 0.1)
    ctx.lineTo(s * 0.46, s * 0.26)
    ctx.moveTo(s * 0.62, s * 0.28)
    ctx.lineTo(s * 0.68, s * 0.1)
    ctx.lineTo(s * 0.54, s * 0.26)
  }
  ctx.fill()
  ctx.stroke()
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
