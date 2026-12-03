import { useEffect, useRef } from 'react'
import { paintStillBackdrop } from '../render/paint'
import { CARD, type Palette } from '../render/theme'

export function Still({ palette }: { palette: Palette }) {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (ctx) paintStillBackdrop(ctx, palette)
  }, [palette])

  return <canvas ref={canvas} className="layer" width={CARD.width} height={CARD.height} aria-hidden />
}
