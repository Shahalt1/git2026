import { useEffect, useRef } from 'react'
import { createShader, type ShaderInstance } from 'shaders/js'
import { mixPalette, type Palette } from '../render/theme'
import { Echo } from './echo'
import { ECHO, echoProps, scenePreset } from './preset'

const FADE = 900

const TERMINAL = new Set([
  'unsupported',
  'no-adapter',
  'no-device',
  'init-failed',
  'device-lost',
  'out-of-memory',
  'gpu-error',
  'render-failed',
  'limit-exceeded',
  'unrecoverable',
  'rebuild_failed',
])

const ease = (amount: number) => 1 - (1 - amount) ** 3

export function Backdrop({ palette, onUnavailable }: { palette: Palette; onUnavailable: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const shader = useRef<ShaderInstance | null>(null)
  const shown = useRef(palette)
  const target = useRef(palette)

  useEffect(() => {
    const element = canvas.current
    if (!element) return
    let cancelled = false
    createShader(element, scenePreset(target.current), {
      components: [Echo],
      disableTelemetry: true,
      onError: (reason) => {
        if (TERMINAL.has(reason)) onUnavailable()
      },
    }).then((instance) => {
      if (cancelled) return instance.destroy()
      shader.current = instance
      if (instance.getFailureReason()) onUnavailable()
    })
    return () => {
      cancelled = true
      shader.current?.destroy()
      shader.current = null
    }
  }, [onUnavailable])

  useEffect(() => {
    const from = shown.current
    const start = performance.now()
    target.current = palette
    let frame = 0
    const step = (now: number) => {
      const amount = Math.min(1, (now - start) / FADE)
      shown.current = mixPalette(from, palette, ease(amount))
      shader.current?.update(ECHO, echoProps(shown.current))
      if (amount < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [palette])

  return <canvas ref={canvas} className="layer" aria-hidden />
}
