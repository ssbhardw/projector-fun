export type AppPage = 'home' | 'wall' | 'draw' | 'demo'

export function pageFromPath(pathname: string): AppPage {
  const trimmed = pathname.replace(/\/+$/, '')
  if (trimmed.endsWith('/wall')) return 'wall'
  if (trimmed.endsWith('/draw')) return 'draw'
  if (trimmed.endsWith('/demo')) return 'demo'
  return 'home'
}

export function appHref(page: 'wall' | 'draw' | 'demo'): string {
  const trimmed = window.location.pathname.replace(/\/+$/, '')
  const base = trimmed.replace(/\/(wall|draw|demo)$/, '')
  return `${base}/${page}`
}
