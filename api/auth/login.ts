import { setCookie } from '../../server/cookies.js'
import { STATE_COOKIE, STATE_SECONDS, authorizeUrl } from '../../server/oauth.js'

const LANGUAGE = /^[a-z]{2}$/

export function GET(request: Request): Response {
  const asked = new URL(request.url).searchParams.get('lang') ?? ''
  const state = `${crypto.randomUUID()}.${LANGUAGE.test(asked) ? asked : 'en'}`
  return new Response(null, {
    status: 302,
    headers: { location: authorizeUrl(request, state), 'set-cookie': setCookie(STATE_COOKIE, state, STATE_SECONDS), 'cache-control': 'no-store' },
  })
}
