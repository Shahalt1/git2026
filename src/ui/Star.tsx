import { useEffect, useState } from 'react'
import { REPOSITORY } from '../project'

const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })

const readStars = async (): Promise<number | null> => {
  const response = await fetch('/api/stars')
  if (!response.ok || !response.headers.get('content-type')?.includes('json')) return null
  return ((await response.json()) as { stars: number | null }).stars
}

export function Star({ label, compact: brief = false }: { label: string; compact?: boolean }) {
  const [stars, setStars] = useState<number | null>(null)

  useEffect(() => {
    readStars().then(setStars, () => setStars(null))
  }, [])

  return (
    <a className="star" href={REPOSITORY.url} target="_blank" rel="noreferrer" aria-label={label} data-compact={brief}>
      <svg viewBox="0 0 16 16" aria-hidden>
        <path d="M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.75.75 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z" />
      </svg>
      {!brief && <span>{label}</span>}
      {stars !== null && <b>{compact.format(stars)}</b>}
    </a>
  )
}
