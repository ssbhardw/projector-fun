type PackedFile = { type: string; gzip: string }

import bundle from './bundle.json' with { type: 'json' }

const files = bundle as Record<string, PackedFile>
const decoded = new Map<string, Uint8Array>()

async function inflate(path: string): Promise<Uint8Array | null> {
  const entry = files[path]
  if (!entry) return null
  const cached = decoded.get(path)
  if (cached) return cached
  const binary = Uint8Array.from(atob(entry.gzip), (char) => char.charCodeAt(0))
  const stream = new Blob([binary]).stream().pipeThrough(new DecompressionStream('gzip'))
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer())
  decoded.set(path, bytes)
  return bytes
}

function contentType(path: string): string {
  const ext = path.split('.').pop() ?? ''
  const types: Record<string, string> = {
    html: 'text/html; charset=utf-8',
    js: 'text/javascript; charset=utf-8',
    css: 'text/css; charset=utf-8',
    svg: 'image/svg+xml',
    png: 'image/png',
    woff2: 'font/woff2',
    woff: 'font/woff',
    webmanifest: 'application/manifest+json',
  }
  return types[ext] ?? 'application/octet-stream'
}

function fileResponse(path: string, bytes: Uint8Array): Response {
  const hashed = path.includes('/assets/')
  return new Response(bytes, {
    headers: {
      'content-type': contentType(path),
      'cache-control': hashed ? 'public, max-age=31536000, immutable' : 'no-cache',
    },
  })
}

function appPath(pathname: string): string {
  const marker = '/web'
  const at = pathname.lastIndexOf(marker)
  if (at < 0) return pathname || '/'
  const rest = pathname.slice(at + marker.length)
  return rest === '' ? '/' : rest
}

Deno.serve(async (req) => {
  const url = new URL(req.url)
  const path = appPath(url.pathname)

  if (path === '/' && !url.pathname.endsWith('/')) {
    return Response.redirect(`${url.origin}${url.pathname}/${url.search}`, 302)
  }

  const filePath = path === '/' ? '/index.html' : path
  const asset = await inflate(filePath)
  if (asset) return fileResponse(filePath, asset)
  if (filePath.includes('.')) return new Response('Not found', { status: 404 })
  const html = await inflate('/index.html')
  if (!html) return new Response('App bundle missing', { status: 500 })
  return fileResponse('/index.html', html)
})
