import { useEffect, useState } from 'react'
import { fontsReady } from '../render/fonts'
import { preloadImage } from '../render/images'
import { applyScript } from '../render/theme'
import { COPY } from '../story/copy'
import { LOCALES, LOCALE_NAMES, detectLocale, withLocale } from '../story/locale'
import { slideImages } from '../story/slides'
import type { Wrapped } from '../wrapped/types'
import { Story } from './Story'

type State =
  | { status: 'loading' }
  | { status: 'making' }
  | { status: 'ready'; wrapped: Wrapped }
  | { status: 'missing'; login: string }
  | { status: 'failed' }
  | { status: 'ask' }

const locale = detectLocale()
const { ui } = COPY[locale]
const params = new URLSearchParams(location.search)
const login = params.get('u')?.trim().toLowerCase() ?? ''

document.documentElement.lang = locale
applyScript(locale)

const initial = (): State => {
  if (params.has('make')) return { status: 'making' }
  if (params.has('failed')) return { status: 'failed' }
  return login ? { status: 'loading' } : { status: 'ask' }
}

const storyFrom = async (url: string): Promise<Wrapped | null> => {
  const response = await fetch(url)
  const typed = response.headers.get('content-type')?.includes('json')
  return response.ok && typed ? ((await response.json()) as Wrapped) : null
}

const load = async (name: string): Promise<State> => {
  const encoded = encodeURIComponent(name)
  const [wrapped] = await Promise.all([
    storyFrom(`/api/story?u=${encoded}`).then((story) => story ?? storyFrom(`/data/${encoded}.json`)),
    fontsReady(),
  ])
  if (!wrapped) return { status: 'missing', login: name }
  await Promise.all(slideImages(wrapped).map(preloadImage))
  return { status: 'ready', wrapped }
}

const make = async (): Promise<State> => {
  const response = await fetch('/api/story', { method: 'POST' })
  if (!response.ok) return { status: 'failed' }
  const { login: made } = (await response.json()) as { login: string }
  location.replace(`?${new URLSearchParams({ u: made, lang: locale })}`)
  return { status: 'making' }
}

const lineOf = (state: State): string => {
  if (state.status === 'missing') return ui.missing(state.login)
  if (state.status === 'failed') return ui.failed
  return state.status === 'making' ? ui.making : ui.tagline
}

export function App() {
  const [state, setState] = useState<State>(initial)

  useEffect(() => {
    if (state.status === 'making') make().then(setState, () => setState({ status: 'failed' }))
    if (state.status === 'loading') load(login).then(setState, () => setState({ status: 'missing', login }))
  }, [])

  if (state.status === 'ready') return <Story wrapped={state.wrapped} locale={locale} />
  if (state.status === 'loading') return <main className="stage" />

  return (
    <main className="stage gate">
      <section>
        <h1>git2026</h1>
        <p aria-live="polite">{lineOf(state)}</p>
        {state.status !== 'making' && (
          <>
            <a className="enter" href={`/api/auth/login?lang=${locale}`}>
              {ui.signIn}
            </a>
            <small>{ui.consent}</small>
            <nav className="languages" aria-label={ui.language}>
              {LOCALES.map((option) => (
                <a key={option} href={withLocale(option)} lang={option} aria-current={option === locale ? 'true' : undefined}>
                  {LOCALE_NAMES[option]}
                </a>
              ))}
            </nav>
          </>
        )}
      </section>
    </main>
  )
}
