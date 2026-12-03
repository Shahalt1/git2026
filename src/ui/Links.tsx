import { useState } from 'react'
import { storyUrl } from '../project'
import type { Copy } from '../story/copy'

const X = 'M12.6 1.5h2.2l-4.8 5.5 5.7 7.5h-4.5L7.7 9.9l-4 4.6H1.5l5.2-5.9L1.2 1.5h4.6l3.2 4.2Zm-.8 11.7h1.2L5 2.8H3.7Z'
const LINKEDIN =
  'M2 5.7h2.6V14H2Zm1.3-4.2a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3ZM6.2 5.7h2.5v1.1c.4-.7 1.3-1.3 2.6-1.3 2.7 0 3.2 1.7 3.2 4V14h-2.6v-4c0-1 0-2.2-1.3-2.2S9 8.8 9 9.9V14H6.2Z'
const LINK =
  'M6.9 9.1a3 3 0 0 0 4.2 0l2.3-2.3a3 3 0 0 0-4.2-4.2l-.7.7M9.1 6.9a3 3 0 0 0-4.2 0L2.6 9.2a3 3 0 0 0 4.2 4.2l.7-.7'
const DONE = 'm3.5 8.5 3 3 6-7'
const COPIED_MS = 1800

const intent = (base: string, params: Record<string, string>) => `${base}?${new URLSearchParams(params)}`

export function Links({ ui, login, year, own }: { ui: Copy['ui']; login: string; year: number; own: boolean }) {
  const [copied, setCopied] = useState(false)
  const url = storyUrl(login)
  const post: Record<string, string> = own ? { text: ui.shareText(year), url } : { url }

  const copy = async () => {
    await navigator.clipboard.writeText(url).catch(() => undefined)
    setCopied(true)
    setTimeout(() => setCopied(false), COPIED_MS)
  }

  return (
    <>
      <a
        className="round"
        href={intent('https://x.com/intent/post', post)}
        target="_blank"
        rel="noreferrer"
        aria-label={ui.shareOn('X')}
      >
        <svg viewBox="0 0 16 16" aria-hidden>
          <path d={X} />
        </svg>
      </a>
      <a
        className="round"
        href={intent('https://www.linkedin.com/sharing/share-offsite/', { url })}
        target="_blank"
        rel="noreferrer"
        aria-label={ui.shareOn('LinkedIn')}
      >
        <svg viewBox="0 0 16 16" aria-hidden>
          <path d={LINKEDIN} />
        </svg>
      </a>
      <button type="button" className="round" aria-label={ui.copyLink} onClick={copy}>
        <svg viewBox="0 0 16 16" aria-hidden data-stroke>
          <path d={copied ? DONE : LINK} />
        </svg>
      </button>
      <span className="sr-only" aria-live="polite">
        {copied ? ui.copied : ''}
      </span>
    </>
  )
}
