import type { PaletteId } from '../render/theme'
import type { ArchetypeId, Wrapped } from '../wrapped/types'
import { count, dayOfYear, firstName, hourLabel, monthName, monthTotals, localDay, localHour, localTime, percent } from './format'

export type Block =
  | { kind: 'eyebrow'; text: string }
  | { kind: 'title'; text: string }
  | { kind: 'caption'; text: string }
  | { kind: 'commit'; message: string; sha: string; repo: string }
  | { kind: 'clock'; hours: number[]; peak: number }
  | { kind: 'year'; year: number; days: number[] }
  | { kind: 'avatar'; url: string }
  | { kind: 'logo'; url: string }
  | { kind: 'badges'; items: { url: string; tier: number }[] }
  | { kind: 'months'; totals: number[]; peak: number }
  | { kind: 'ranking'; rows: { name: string; value?: string; image?: string }[] }
  | { kind: 'emblem'; archetype: ArchetypeId }

export type Slide = { id: string; palette: PaletteId; blocks: Block[] }

const ARCHETYPE: Record<ArchetypeId, { title: string; line: (wrapped: Wrapped) => string }> = {
  starter: {
    title: 'The Serial Starter',
    line: ({ totals, topRepo }) =>
      `You pushed to ${count(totals.repos)} repos this year, and no single one got more than ${percent(topRepo?.share ?? 0)} of you.`,
  },
  finisher: {
    title: 'The Finisher',
    line: ({ topRepo }) => `${percent(topRepo?.share ?? 0)} of your commits went to ${topRepo?.name}. You pick one thing and see it through.`,
  },
  night: {
    title: 'The Night Shipper',
    line: ({ clock }) => `${percent(clock.nightShare)} of your commits landed between 10 PM and 5 AM. The lights were off, the terminal was not.`,
  },
  weekender: {
    title: 'The Weekender',
    line: ({ clock }) => `${percent(clock.weekendShare)} of your commits happened on a Saturday or Sunday. Rest is for Mondays.`,
  },
  reviewer: {
    title: 'The Reviewer',
    line: ({ totals }) => `You reviewed ${count(totals.reviews)} pull requests. Other people ship because you read.`,
  },
  gardener: {
    title: 'The Gardener',
    line: ({ calendar }) => `You showed up on ${count(calendar.activeDays)} different days. A little every day, all year.`,
  },
}

const clockLine = ({ clock, calendar }: Wrapped) =>
  clock.nightShare >= 0.25
    ? `${percent(clock.nightShare)} of your commits landed between 10 PM and 5 AM. Sleep is still an open issue.`
    : clock.weekendShare >= 0.3
      ? `${percent(clock.weekendShare)} of your commits happened on a weekend. Rest is for Mondays.`
      : `You showed up on ${count(calendar.activeDays)} different days, and this was your hour.`

const introLine = ({ totals }: Wrapped) =>
  totals.privateShare > 0
    ? `${count(totals.contributions)} contributions this year, ${percent(totals.privateShare)} of them behind closed doors. Here is what they say about you.`
    : `${count(totals.contributions)} contributions this year. Here is what they say about you.`

const languageTitle = ({ languages }: Wrapped) => {
  const [first] = languages.top
  return first && first.share >= 0.6 ? `${first.name} did the talking` : `You spoke ${count(languages.count)} languages`
}

const languageLine = ({ languages }: Wrapped) => {
  const [first] = languages.top
  return first && first.share >= 0.6
    ? `${percent(first.share)} of your commits went to ${first.name}. The other ${count(languages.count - 1)} languages shared what was left.`
    : `${count(languages.count)} languages showed up in your repos this year. These got most of you.`
}

const shortName = (repo: string) => (repo.split('/')[1] ?? repo).replace(/^-+/, '')

const monthSlide = ({ year, calendar }: Wrapped): Slide => {
  const totals = monthTotals(year, calendar.days)
  const most = Math.max(...totals)
  const peak = totals.indexOf(most)
  const typical = (totals.reduce((sum, value) => sum + value, 0) - most) / Math.max(1, totals.filter((value) => value > 0).length - 1)
  return {
    id: 'month',
    palette: 'coral',
    blocks: [
      { kind: 'eyebrow', text: 'Your loudest month' },
      { kind: 'title', text: `${monthName(peak)} was a lot` },
      { kind: 'months', totals, peak },
      {
        kind: 'caption',
        text: `${count(most)} contributions in ${monthName(peak)}, against ${count(Math.round(typical))} in a normal month.`,
      },
    ],
  }
}

const repoSlides = ({ topRepos, totals }: Wrapped): Slide[] => {
  const [first] = topRepos
  if (!first) return []
  return [
    {
      id: 'repos',
      palette: 'tide',
      blocks: [
        { kind: 'eyebrow', text: 'Where your commits went' },
        { kind: 'title', text: `${shortName(first.name)} came first` },
        { kind: 'ranking', rows: topRepos.map((repo) => ({ name: shortName(repo.name), value: count(repo.commits) })) },
        { kind: 'caption', text: `${count(first.commits)} commits to ${first.name}, out of ${count(totals.repos)} public repos you pushed to.` },
      ],
    },
  ]
}

const TOP_ORGS = 5

const orgLine = (orgs: Wrapped['orgs']) =>
  `${orgs[0]?.name} got the most of your public commits, pull requests, issues and reviews.`

export const slideImages = (wrapped: Wrapped): string[] => [
  wrapped.user.avatarUrl,
  ...(wrapped.external.top ? [wrapped.external.top.avatarUrl] : []),
  ...wrapped.achievements.slice(0, SHELF).map((badge) => badge.imageUrl),
  ...wrapped.orgs.slice(0, TOP_ORGS).map((org) => org.avatarUrl),
]

const orgSlides = ({ orgs }: Wrapped): Slide[] => {
  const [first] = orgs
  if (!first) return []
  return [
    {
      id: 'orgs',
      palette: 'violet',
      blocks: [
        { kind: 'eyebrow', text: 'Who you built with' },
        { kind: 'title', text: orgs.length === 1 ? `All in on ${first.name}` : `You showed up in ${count(orgs.length)} orgs` },
        {
          kind: 'ranking',
          rows: orgs.slice(0, TOP_ORGS).map((org) => ({ name: org.name, image: org.avatarUrl })),
        },
        { kind: 'caption', text: orgLine(orgs) },
      ],
    },
  ]
}

const streakSlides = ({ calendar, year }: Wrapped): Slide[] => {
  if (calendar.longestStreak < 3) return []
  const from = dayOfYear(year, calendar.streakStart)
  const to = dayOfYear(year, calendar.streakStart + calendar.longestStreak - 1)
  return [
    {
      id: 'streak',
      palette: 'ember',
      blocks: [
        { kind: 'eyebrow', text: 'Your longest streak' },
        { kind: 'title', text: `${count(calendar.longestStreak)} days straight` },
        { kind: 'caption', text: `From ${from} to ${to} you did not miss a single day.` },
      ],
    },
  ]
}

const SHELF = 6

const listed = (names: string[]) =>
  names.length <= 1 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`

const achievementSlides = ({ achievements }: Wrapped): Slide[] => {
  if (achievements.length === 0) return []
  const shelf = achievements.slice(0, SHELF)
  const best = [...achievements].sort((a, b) => b.tier - a.tier)[0]
  return [
    {
      id: 'achievements',
      palette: 'gold',
      blocks: [
        { kind: 'eyebrow', text: 'Your trophy shelf' },
        { kind: 'title', text: `${count(achievements.length)} ${achievements.length === 1 ? 'badge' : 'badges'} earned` },
        { kind: 'badges', items: shelf.map((badge) => ({ url: badge.imageUrl, tier: badge.tier })) },
        {
          kind: 'caption',
          text:
            best && best.tier > 1
              ? `${listed(shelf.map((badge) => badge.name))}. ${best.name} is your highest, at x${best.tier}.`
              : `${listed(shelf.map((badge) => badge.name))}.`,
        },
      ],
    },
  ]
}

const trailSlides = ({ totals }: Wrapped): Slide[] => {
  const rows = [
    { name: 'Issues opened', amount: totals.issues },
    { name: 'Pull requests', amount: totals.pullRequests },
    { name: 'Reviews', amount: totals.reviews },
  ]
    .filter((row) => row.amount > 0)
    .sort((a, b) => b.amount - a.amount)
  const [first] = rows
  if (!first || rows.length < 2) return []
  return [
    {
      id: 'trail',
      palette: 'ice',
      blocks: [
        { kind: 'eyebrow', text: 'Beyond the commits' },
        { kind: 'title', text: `${count(first.amount)} ${first.name.toLowerCase()}` },
        { kind: 'ranking', rows: rows.map((row) => ({ name: row.name, value: count(row.amount) })) },
        { kind: 'caption', text: 'Everything you opened, proposed and read in public repos this year.' },
      ],
    },
  ]
}

const KNOWN_PROJECT = 50

const externalSlides = ({ external }: Wrapped): Slide[] => {
  const { top } = external
  if (!top || top.stars < KNOWN_PROJECT) return []
  const reach =
    external.repos > 1
      ? `You landed ${count(external.pulls)} pull requests in ${count(external.repos)} projects you do not own.`
      : `You landed ${count(top.pulls)} pull ${top.pulls === 1 ? 'request' : 'requests'} in a project you do not own.`
  return [
    {
      id: 'external',
      palette: 'moss',
      blocks: [
        { kind: 'eyebrow', text: 'Beyond your own repos' },
        { kind: 'logo', url: top.avatarUrl },
        { kind: 'title', text: `${shortName(top.name)} merged your code` },
        { kind: 'caption', text: `${count(top.stars)} stars on ${top.name}, and part of it is yours now. ${reach}` },
      ],
    },
  ]
}

const starSlides = ({ stars, year }: Wrapped): Slide[] => {
  if (stars.total === 0) return []
  const lead = stars.top ? ` ${shortName(stars.top.name)} leads with ${count(stars.top.stars)}.` : ''
  return [
    {
      id: 'stars',
      palette: 'coral',
      blocks: [
        { kind: 'eyebrow', text: 'People noticed' },
        { kind: 'title', text: stars.gained > 0 ? `${count(stars.gained)} new stars in ${year}` : `${count(stars.total)} stars and counting` },
        { kind: 'caption', text: `The repos under your name now hold ${count(stars.total)} stars.${lead}` },
      ],
    },
  ]
}

const opening = (hour: number) => (hour < 6 ? 'You did not wait for sunrise' : 'First things first')

export const buildSlides = (wrapped: Wrapped): Slide[] => {
  const { user, firstCommit, clock, calendar, archetype, year } = wrapped
  const persona = ARCHETYPE[archetype.id]
  const slides: Slide[] = [
    {
      id: 'intro',
      palette: 'violet',
      blocks: [
        { kind: 'avatar', url: user.avatarUrl },
        { kind: 'eyebrow', text: `@${user.login}` },
        { kind: 'title', text: `${firstName(user.name)}, your ${year} is ready to merge` },
        { kind: 'caption', text: introLine(wrapped) },
      ],
    },
  ]

  if (firstCommit) {
    slides.push({
      id: 'first-commit',
      palette: 'ember',
      blocks: [
        { kind: 'eyebrow', text: opening(localHour(firstCommit.at, firstCommit.offset)) },
        { kind: 'title', text: `${localDay(firstCommit.at, firstCommit.offset)}, ${localTime(firstCommit.at, firstCommit.offset)}` },
        { kind: 'commit', message: firstCommit.message, sha: firstCommit.sha.slice(0, 7), repo: firstCommit.repo },
        { kind: 'caption', text: `Your first commit of ${year}.` },
      ],
    })
  }

  slides.push(
    {
      id: 'year',
      palette: 'moss',
      blocks: [
        { kind: 'eyebrow', text: 'Your year, day by day' },
        { kind: 'title', text: `${count(calendar.activeDays)} days you showed up` },
        { kind: 'year', year, days: calendar.days },
        {
          kind: 'caption',
          text: `Your biggest day was ${dayOfYear(year, calendar.bestDay.index)}, with ${count(calendar.bestDay.count)} contributions.`,
        },
      ],
    },
    ...streakSlides(wrapped),
    monthSlide(wrapped),
    {
      id: 'clock',
      palette: 'tide',
      blocks: [
        { kind: 'eyebrow', text: 'Your coding clock' },
        { kind: 'title', text: `You peak at ${hourLabel(clock.peakHour)}` },
        { kind: 'clock', hours: clock.hours, peak: clock.peakHour },
        { kind: 'caption', text: clockLine(wrapped) },
      ],
    },
    ...(wrapped.languages.top.length > 0
      ? [
          {
            id: 'languages',
            palette: 'orchid' as const,
            blocks: [
              { kind: 'eyebrow' as const, text: 'Your top languages' },
              { kind: 'title' as const, text: languageTitle(wrapped) },
              {
                kind: 'ranking' as const,
                rows: wrapped.languages.top.map((language) => ({ name: language.name, value: percent(language.share) })),
              },
              { kind: 'caption' as const, text: languageLine(wrapped) },
            ],
          },
        ]
      : []),
    ...repoSlides(wrapped),
    ...trailSlides(wrapped),
    ...orgSlides(wrapped),
    ...externalSlides(wrapped),
    ...starSlides(wrapped),
    ...achievementSlides(wrapped),
    {
      id: 'archetype',
      palette: 'rose',
      blocks: [
        { kind: 'eyebrow', text: 'Your dev archetype' },
        { kind: 'title', text: persona.title },
        { kind: 'emblem', archetype: archetype.id },
        { kind: 'caption', text: persona.line(wrapped) },
      ],
    },
  )

  return slides
}

export const slideText = (slide: Slide): string =>
  slide.blocks
    .map((block) => ('text' in block ? block.text : block.kind === 'commit' ? block.message : ''))
    .filter(Boolean)
    .join('. ')
