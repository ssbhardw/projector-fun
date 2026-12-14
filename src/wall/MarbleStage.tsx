import { useEffect, useRef, type MutableRefObject } from 'react'
import type { MarblePiece } from '../shared/types'
import { createMarbleGame, type MarbleGame } from './marbleGame'

export function MarbleStage({
  pieces,
  starLayout,
  dropRef,
}: {
  pieces: MarblePiece[]
  starLayout: string
  dropRef: MutableRefObject<(burst: boolean) => void>
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const gameRef = useRef<MarbleGame | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const game = createMarbleGame(canvas)
    gameRef.current = game
    dropRef.current = (burst) => game.drop(burst)
    return () => {
      dropRef.current = () => {}
      game.destroy()
      gameRef.current = null
    }
  }, [dropRef])

  useEffect(() => {
    gameRef.current?.sync(pieces, starLayout)
  }, [pieces, starLayout])

  return <canvas ref={canvasRef} className="marble-canvas" data-testid="marble-canvas" />
}
