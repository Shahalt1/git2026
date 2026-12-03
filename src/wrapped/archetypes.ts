import { ARCHETYPES, type ArchetypeId } from './types.js'

export type Traits = {
  repos: number
  topShare: number
  nightShare: number
  weekendShare: number
  reviewRatio: number
  activeDays: number
}

const CEILING = 3

const SCORES: Record<ArchetypeId, (traits: Traits) => number> = {
  starter: (traits) => (traits.repos / 25) * (1 - traits.topShare),
  finisher: (traits) => traits.topShare / 0.6,
  night: (traits) => traits.nightShare / 0.25,
  weekender: (traits) => traits.weekendShare / 0.35,
  reviewer: (traits) => traits.reviewRatio / 0.25,
  gardener: (traits) => traits.activeDays / 250,
}

export const scoreArchetypes = (traits: Traits): { id: ArchetypeId; scores: Record<ArchetypeId, number> } => {
  const scores = Object.fromEntries(
    ARCHETYPES.map((id) => [id, Math.min(CEILING, Number(SCORES[id](traits).toFixed(3)))]),
  ) as Record<ArchetypeId, number>
  const id = ARCHETYPES.reduce((best, candidate) => (scores[candidate] > scores[best] ? candidate : best))
  return { id, scores }
}
