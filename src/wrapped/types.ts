export const ARCHETYPES = ['starter', 'finisher', 'night', 'weekender', 'reviewer', 'gardener'] as const

export type ArchetypeId = (typeof ARCHETYPES)[number]

export type Commit = {
  repo: string
  sha: string
  message: string
  at: number
  additions: number
  deletions: number
}

export type OffsetSample = { at: number; offset: number }

export type RepoActivity = {
  name: string
  commits: number
  createdAt: string
  languages: { name: string; size: number }[]
}

export type Stars = { total: number; gained: number; top: { name: string; stars: number } | null }

export type OrgActivity = { name: string; avatarUrl: string; contributions: number }

export type External = {
  pulls: number
  repos: number
  top: { name: string; stars: number; avatarUrl: string; pulls: number } | null
}

export type Achievement = { id: string; name: string; imageUrl: string; tier: number }

export type Profile = {
  id: string
  login: string
  name: string
  avatarUrl: string
  pullRequests: number
  reviews: number
  issues: number
  newRepos: number
  contributions: number
  privateContributions: number
  days: number[]
  orgs: OrgActivity[]
  repos: RepoActivity[]
}

export type Wrapped = {
  year: number
  generatedAt: string
  user: { login: string; name: string; avatarUrl: string }
  totals: {
    contributions: number
    privateShare: number
    commits: number
    repos: number
    newRepos: number
    pullRequests: number
    reviews: number
    issues: number
  }
  firstCommit: { repo: string; sha: string; message: string; at: number; offset: number } | null
  calendar: {
    days: number[]
    activeDays: number
    longestStreak: number
    streakStart: number
    bestDay: { index: number; count: number }
  }
  clock: {
    hours: number[]
    peakHour: number
    nightShare: number
    weekendShare: number
  }
  languages: { top: { name: string; share: number }[]; count: number }
  topRepos: { name: string; commits: number }[]
  orgs: OrgActivity[]
  stars: Stars
  external: External
  achievements: Achievement[]
  offsets: number[]
  topRepo: { name: string; commits: number; share: number } | null
  archetype: { id: ArchetypeId; scores: Record<ArchetypeId, number> }
}
