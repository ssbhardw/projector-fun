import { copyFile, mkdir } from 'node:fs/promises'
import path from 'node:path'

const dist = path.resolve(import.meta.dirname, '../dist')
const index = path.join(dist, 'index.html')
await mkdir(path.join(dist, 'wall'), { recursive: true })
await mkdir(path.join(dist, 'draw'), { recursive: true })
await mkdir(path.join(dist, 'demo'), { recursive: true })
for (const target of ['404.html', 'wall/index.html', 'draw/index.html', 'demo/index.html']) {
  await copyFile(index, path.join(dist, target))
}
console.log('SPA fallbacks copied for /wall, /draw, and /demo')
