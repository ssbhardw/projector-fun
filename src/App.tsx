import { lazy, Suspense } from 'react'
import { pageFromPath } from './shared/paths'
import { Landing } from './pages/Landing'

const Wall = lazy(() => import('./pages/Wall').then((module) => ({ default: module.Wall })))
const Draw = lazy(() => import('./pages/Draw').then((module) => ({ default: module.Draw })))
const Demo = lazy(() => import('./pages/Demo').then((module) => ({ default: module.Demo })))

export function App() {
  const name = pageFromPath(window.location.pathname)
  let page = <Landing />
  if (name === 'wall') page = <Wall />
  else if (name === 'draw') page = <Draw />
  else if (name === 'demo') page = <Demo />
  return <Suspense fallback={<div className="boot-screen">Projector Fun</div>}>{page}</Suspense>
}
