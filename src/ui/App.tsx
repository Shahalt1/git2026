import { useEffect, useState } from 'react'
import { fontsReady } from '../render/fonts'
import { preloadImage } from '../render/images'
import { slideImages } from '../story/slides'
import type { Wrapped } from '../wrapped/types'
import { Story } from './Story'

type State = { status: 'loading' } | { status: 'ready'; wrapped: Wrapped } | { status: 'missing'; login: string } | { status: 'ask' }

const login = () => new URLSearchParams(location.search).get('u')?.trim().toLowerCase() ?? ''

const load = async (name: string): Promise<State> => {
  const [response] = await Promise.all([fetch(`/data/${encodeURIComponent(name)}.json`), fontsReady()])
  const typed = response.headers.get('content-type')?.includes('json')
  if (!response.ok || !typed) return { status: 'missing', login: name }
  const wrapped = (await response.json()) as Wrapped
  await Promise.all(slideImages(wrapped).map(preloadImage))
  return { status: 'ready', wrapped }
}

export function App() {
  const [state, setState] = useState<State>(() => (login() ? { status: 'loading' } : { status: 'ask' }))

  useEffect(() => {
    const name = login()
    if (name) load(name).then(setState)
  }, [])

  if (state.status === 'ready') return <Story wrapped={state.wrapped} />
  if (state.status === 'loading') return <main className="stage" />

  return (
    <main className="stage gate">
      <form>
        <h1>git2026</h1>
        <p>{state.status === 'missing' ? `${state.login} is not unwrapped yet. We are opening to everyone soon.` : 'Your year on GitHub.'}</p>
        <input name="u" placeholder="GitHub username" autoComplete="off" autoCapitalize="off" spellCheck={false} required />
        <button type="submit">Unwrap</button>
      </form>
    </main>
  )
}
