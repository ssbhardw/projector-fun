import { useEffect, useRef } from 'react'
import type { Creature, WorldId } from '../shared/types'
import { createWorld, type WorldApi } from './scene'

export function WorldStage({ world, creatures }: { world: WorldId; creatures: Creature[] }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const apiRef = useRef<WorldApi | null>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    const api = createWorld(host)
    apiRef.current = api
    let frame = 0
    let last = performance.now()
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      api.tick(dt)
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(frame)
      api.dispose()
      apiRef.current = null
    }
  }, [])

  useEffect(() => {
    apiRef.current?.setWorld(world)
  }, [world])

  useEffect(() => {
    apiRef.current?.syncCreatures(creatures)
  }, [creatures])

  return <div ref={hostRef} className="stage-host" data-testid="world-stage" />
}
