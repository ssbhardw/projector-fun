import { deflateSync } from 'node:zlib'
import { mkdirSync, writeFileSync } from 'node:fs'

function crc32(buf) {
  let c = ~0
  for (let i = 0; i < buf.length; i += 1) {
    c ^= buf[i]
    for (let k = 0; k < 8; k += 1) c = (c >>> 1) ^ (0xedb88320 & -(c & 1))
  }
  return ~c >>> 0
}

function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const name = Buffer.from(type)
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(Buffer.concat([name, data])))
  return Buffer.concat([len, name, data, crc])
}

function encodePNG(size, paint) {
  const raw = Buffer.alloc((size * 4 + 1) * size)
  for (let y = 0; y < size; y += 1) {
    const row = y * (size * 4 + 1)
    raw[row] = 0
    for (let x = 0; x < size; x += 1) {
      const [r, g, b, a] = paint(x + 0.5, y + 0.5, size)
      const offset = row + 1 + x * 4
      raw[offset] = r
      raw[offset + 1] = g
      raw[offset + 2] = b
      raw[offset + 3] = a
    }
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8
  ihdr[9] = 6
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  return Buffer.concat([signature, chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])
}

function paint(x, y, size) {
  const nx = x / size
  const ny = y / size
  const inset = 0.08
  const inRound = nx > inset && nx < 1 - inset && ny > inset && ny < 1 - inset
  if (!inRound) return [0, 0, 0, 0]
  let r = 42
  let g = 23
  let b = 72
  const screen = nx > 0.22 && nx < 0.78 && ny > 0.22 && ny < 0.62
  if (screen) {
    const t = (ny - 0.22) / 0.4
    r = Math.round(8 + t * 20)
    g = Math.round(50 + t * 90)
    b = Math.round(70 + t * 20)
  }
  const beam = ny > 0.6 && ny < 0.86 && Math.abs(nx - 0.5) < 0.08 + (ny - 0.6) * 0.55
  if (beam) {
    r = 255
    g = 209
    b = 102
  }
  const dx = (nx - 0.56) / 0.12
  const dy = (ny - 0.4) / 0.07
  if (dx * dx + dy * dy < 1 && screen) {
    r = 62
    g = 198
    b = 255
  }
  return [r, g, b, 255]
}

mkdirSync(new URL('../public/icons/', import.meta.url), { recursive: true })
const dir = new URL('../public/icons/', import.meta.url)
writeFileSync(new URL('icon-192.png', dir), encodePNG(192, paint))
writeFileSync(new URL('icon-512.png', dir), encodePNG(512, paint))
writeFileSync(new URL('apple-touch-icon.png', dir), encodePNG(180, paint))
console.log('icons written')
