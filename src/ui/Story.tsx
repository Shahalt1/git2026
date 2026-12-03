import { useCallback, useEffect, useMemo, useState } from 'react'
import { layoutSlide } from '../render/layout'
import { PALETTES } from '../render/theme'
import { Backdrop } from '../scene/Backdrop'
import { shareCard } from '../share/card'
import { buildSlides, slideText } from '../story/slides'
import type { Wrapped } from '../wrapped/types'
import { Sheet } from './Sheet'
import { Still } from './Still'

type Sharing = 'idle' | 'busy' | 'saved'

const LABEL: Record<Sharing, string> = { idle: 'Share this story', busy: 'Rendering…', saved: 'Saved' }

export function Story({ wrapped }: { wrapped: Wrapped }) {
  const slides = useMemo(() => buildSlides(wrapped), [wrapped])
  const [index, setIndex] = useState(0)
  const [live, setLive] = useState(true)
  const [sharing, setSharing] = useState<Sharing>('idle')
  const slide = slides[index] ?? slides[0]
  const ops = useMemo(() => (slide ? layoutSlide(slide) : []), [slide])
  const palette = PALETTES[slide?.palette ?? 'violet']

  const move = useCallback(
    (step: number) => setIndex((current) => Math.min(slides.length - 1, Math.max(0, current + step))),
    [slides.length],
  )
  const fallBack = useCallback(() => setLive(false), [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight' || event.key === ' ') move(1)
      if (event.key === 'ArrowLeft') move(-1)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [move])

  if (!slide) return null

  const share = async () => {
    setSharing('busy')
    const outcome = await shareCard({
      ops,
      palette,
      handle: wrapped.user.login,
      year: wrapped.year,
      name: slide.id,
    }).catch(() => 'idle' as const)
    setSharing(outcome === 'saved' ? 'saved' : 'idle')
    if (outcome === 'saved') setTimeout(() => setSharing('idle'), 1800)
  }

  return (
    <main className="stage" style={{ '--accent': palette.accent } as React.CSSProperties}>
      {live ? <Backdrop palette={palette} onUnavailable={fallBack} /> : <Still palette={palette} />}
      <Sheet ops={ops} palette={palette} />
      <p className="sr-only" aria-live="polite">
        {slideText(slide)}
      </p>
      <ol className="progress" aria-label={`Story ${index + 1} of ${slides.length}`}>
        {slides.map((item, position) => (
          <li key={item.id} data-done={position <= index} />
        ))}
      </ol>
      <button type="button" className="zone zone-back" aria-label="Previous" onClick={() => move(-1)} />
      <button type="button" className="zone zone-next" aria-label="Next" onClick={() => move(1)} />
      <button type="button" className="share" disabled={sharing === 'busy'} onClick={share}>
        {LABEL[sharing]}
      </button>
    </main>
  )
}
