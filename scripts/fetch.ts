import { execFileSync } from 'node:child_process'
import { mkdir, writeFile } from 'node:fs/promises'
import { fetchAchievements } from '../src/wrapped/achievements'
import { createGraph, fetchCommits, fetchExternal, fetchProfile, fetchStars, pooled } from '../src/wrapped/github'
import { buildWrapped } from '../src/wrapped/insights'
import { sampleOffsets } from '../src/wrapped/offsets'

const HALF_DAY = 12 * 3_600_000
const OFFSET_SAMPLES = 40
const OUTPUT = new URL('../public/data/', import.meta.url)

const token = () => process.env.GITHUB_TOKEN ?? execFileSync('gh', ['auth', 'token'], { encoding: 'utf8' }).trim()

const main = async () => {
  const [login, yearArgument] = process.argv.slice(2)
  if (!login) throw new Error('Usage: npm run fetch -- <github-login> [year]')
  const year = Number(yearArgument ?? new Date().getFullYear())
  const window = {
    since: new Date(Date.UTC(year, 0, 1) - HALF_DAY).toISOString(),
    until: new Date(Date.UTC(year + 1, 0, 1) + HALF_DAY).toISOString(),
  }

  const graph = createGraph(token())
  const [profile, stars, external, achievements] = await Promise.all([
    fetchProfile(graph, login, year),
    fetchStars(graph, login, year),
    fetchExternal(graph, login, year),
    fetchAchievements(login),
  ])
  const histories = await pooled(profile.repos, 6, (repo) =>
    fetchCommits(graph, repo.name, profile.id, window).catch(() => []),
  )
  const commits = histories.flat()
  const samples = await sampleOffsets(commits, OFFSET_SAMPLES)
  const wrapped = buildWrapped({ year, profile, stars, external, achievements, commits, samples })

  await mkdir(OUTPUT, { recursive: true })
  await writeFile(new URL(`${profile.login.toLowerCase()}.json`, OUTPUT), JSON.stringify(wrapped, null, 2))
  console.log(
    JSON.stringify(
      {
        ...wrapped,
        calendar: { ...wrapped.calendar, days: `${wrapped.calendar.days.length} days` },
        clock: { ...wrapped.clock, hours: wrapped.clock.hours.join(' ') },
      },
      null,
      2,
    ),
  )
  console.log(`\n${commits.length} commits read from ${profile.repos.length} public repos, ${samples.length} offsets sampled`)
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
