import { pooled } from './github.js'
import type { Commit, OffsetSample } from './types.js'

const HEAD_BYTES = 2048
const DATE_LINE = /^Date: .*? ([+-])(\d{2})(\d{2})\s*$/m
const WEB_MADE = /^Merge (pull request|branch)/

const readHead = async (url: string): Promise<string> => {
  const response = await fetch(url, { headers: { range: `bytes=0-${HEAD_BYTES - 1}`, 'user-agent': 'gitwrapped' } })
  if (!response.ok || !response.body) return ''
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let text = ''
  while (text.length < HEAD_BYTES) {
    const { done, value } = await reader.read()
    if (done) break
    text += decoder.decode(value, { stream: true })
  }
  await reader.cancel().catch(() => undefined)
  return text
}

const offsetOf = async (commit: Commit): Promise<OffsetSample | null> => {
  const head = await readHead(`https://github.com/${commit.repo}/commit/${commit.sha}.patch`)
  const match = DATE_LINE.exec(head)
  if (!match) return null
  const minutes = Number(match[2]) * 60 + Number(match[3])
  return { at: commit.at, offset: match[1] === '-' ? -minutes : minutes }
}

const spread = <T>(items: T[], count: number): T[] => {
  if (items.length <= count) return items
  const step = (items.length - 1) / (count - 1)
  return Array.from({ length: count }, (_, index) => items[Math.round(index * step)] as T)
}

const withoutStrays = (samples: OffsetSample[]): OffsetSample[] =>
  samples.filter((sample, index) => {
    const before = samples[index - 1]?.offset
    const after = samples[index + 1]?.offset
    return !(sample.offset === 0 && before !== undefined && before === after && before !== 0)
  })

export const sampleOffsets = async (commits: Commit[], count: number): Promise<OffsetSample[]> => {
  const authored = commits.filter((commit) => !WEB_MADE.test(commit.message)).sort((a, b) => a.at - b.at)
  const samples = await pooled(spread(authored, count), 6, offsetOf)
  return withoutStrays(samples.filter((sample): sample is OffsetSample => sample !== null))
}

export const offsetAt = (samples: OffsetSample[], at: number): number => {
  let nearest = samples[0]
  if (!nearest) return 0
  for (const sample of samples) {
    if (Math.abs(sample.at - at) < Math.abs(nearest.at - at)) nearest = sample
  }
  return nearest.offset
}
