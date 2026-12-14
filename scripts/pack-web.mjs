import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { gzipSync } from 'node:zlib'

const root = path.resolve(import.meta.dirname, '..')
const dist = path.join(root, 'dist')
const out = path.join(root, 'supabase/functions/web/bundle.json')

async function walk(dir) {
  const found = []
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) found.push(...(await walk(full)))
    else found.push(full)
  }
  return found
}

const bundle = {}
for (const file of await walk(dist)) {
  const rel = `/${path.relative(dist, file).split(path.sep).join('/')}`
  const gzip = gzipSync(await readFile(file), { level: 9 })
  bundle[rel] = { type: path.extname(file).slice(1), gzip: gzip.toString('base64') }
}

await mkdir(path.dirname(out), { recursive: true })
await writeFile(out, JSON.stringify(bundle))
const bytes = Buffer.byteLength(JSON.stringify(bundle))
console.log(`${Object.keys(bundle).length} files, bundle ${(bytes / 1024 / 1024).toFixed(2)} MB`)
