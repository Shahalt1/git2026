import { useEffect, useRef } from 'react'
import type { Op } from '../render/layout'
import { paintOps } from '../render/paint'
import { CARD, type Palette } from '../render/theme'

export function Sheet({ ops, palette }: { ops: Op[]; palette: Palette }) {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const element = canvas.current
    const ctx = element?.getContext('2d')
    if (!element || !ctx) return
    const start = performance.now()
    let frame = 0
    const draw = (now: number) => {
      const width = Math.round(element.clientWidth * devicePixelRatio)
      const height = Math.round((width * CARD.height) / CARD.width)
      if (element.width !== width || element.height !== height) {
        element.width = width
        element.height = height
      }
      const scale = width / CARD.width
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      ctx.clearRect(0, 0, CARD.width, CARD.height)
      paintOps(ctx, ops, palette, (now - start) / 1000)
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [ops, palette])

  return <canvas ref={canvas} className="layer" aria-hidden />
}
