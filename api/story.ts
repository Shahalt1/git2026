import { clearCookie, readCookie } from '../server/cookies.js'
import { TOKEN_COOKIE } from '../server/oauth.js'
import { YEAR, isFresh, readStory, saveStory } from '../server/stories.js'
import { generateWrapped, viewerLogin } from '../src/wrapped/generate.js'

const LOGIN = /^[a-z\d](?:[a-z\d-]{0,38})$/i

const json = (body: unknown, status: number, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...headers } })

export async function GET(request: Request): Promise<Response> {
  const login = new URL(request.url).searchParams.get('u') ?? ''
  if (!LOGIN.test(login)) return json({ error: 'invalid' }, 400)
  const story = await readStory(login)
  if (!story) return json({ error: 'missing' }, 404, { 'cache-control': 'no-store' })
  return json(story, 200, { 'cache-control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=600' })
}

export async function POST(request: Request): Promise<Response> {
  const token = readCookie(request, TOKEN_COOKIE)
  if (!token) return json({ error: 'signed-out' }, 401)
  const done = { 'set-cookie': clearCookie(TOKEN_COOKIE), 'cache-control': 'no-store' }
  try {
    const login = await viewerLogin(token)
    if (!(await isFresh(login))) {
      const { wrapped } = await generateWrapped(token, login, YEAR)
      await saveStory(wrapped)
    }
    return json({ login: login.toLowerCase() }, 200, done)
  } catch {
    return json({ error: 'failed' }, 502, done)
  }
}
