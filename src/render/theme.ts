export const CARD = { width: 1080, height: 1920, side: 96, top: 380, bottom: 1420, footer: 1530 } as const

export const INK = '#121212'

export type FontRole = 'display' | 'text' | 'mono'

const LATIN: Record<FontRole, string> = { display: '"Unbounded Variable"', text: '"Geist Variable"', mono: '"Geist Mono Variable"' }

const SCRIPTS: Record<string, string> = {
  zh: '"PingFang SC", "Noto Sans CJK SC", "Noto Sans SC", "Microsoft YaHei"',
  ja: '"Hiragino Sans", "Noto Sans CJK JP", "Noto Sans JP", "Yu Gothic"',
}

const stacks = (script?: string): Record<FontRole, string> => ({
  display: [LATIN.display, script, 'system-ui', 'sans-serif'].filter(Boolean).join(', '),
  text: [LATIN.text, script, 'system-ui', 'sans-serif'].filter(Boolean).join(', '),
  mono: [LATIN.mono, script, 'ui-monospace', 'monospace'].filter(Boolean).join(', '),
})

export const FONT = stacks()

export const applyScript = (locale: string) => Object.assign(FONT, stacks(SCRIPTS[locale]))

export type Palette = {
  low: string
  mid: string
  high: string
  accent: string
  twist: number
  warp: number
}

export const PALETTES = {
  violet: { low: '#3a1fd1', mid: '#4f7bff', high: '#a6e84d', accent: '#b5a6ff', twist: 0, warp: 0.25 },
  ember: { low: '#e5383b', mid: '#2fbf5f', high: '#4f7cff', accent: '#ff7b6b', twist: 1, warp: 0.45 },
  moss: { low: '#0f6b2f', mid: '#3fb950', high: '#d6ff72', accent: '#c8f56f', twist: 0, warp: 0.35 },
  tide: { low: '#0b4fd8', mid: '#22c7d6', high: '#f5ff7a', accent: '#a5ecf2', twist: 0, warp: 0.35 },
  coral: { low: '#c81d4e', mid: '#ff6b3d', high: '#ffe45c', accent: '#ffb3a1', twist: 1, warp: 0.4 },
  rose: { low: '#8a1fd1', mid: '#ff4f8b', high: '#ffd0a8', accent: '#ffb0d0', twist: -1, warp: 0.4 },
  ice: { low: '#2338d8', mid: '#7aa2ff', high: '#e8f0ff', accent: '#b9ccff', twist: 0, warp: 0.3 },
  gold: { low: '#b8500b', mid: '#ffb020', high: '#fff3a0', accent: '#ffd98a', twist: 1, warp: 0.35 },
  orchid: { low: '#5a2be0', mid: '#ff4fa3', high: '#ffb86b', accent: '#c4b0ff', twist: -1, warp: 0.5 },
} satisfies Record<string, Palette>

export type PaletteId = keyof typeof PALETTES

const channels = (hex: string) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16))

export const mixHex = (from: string, to: string, amount: number): string => {
  const a = channels(from)
  const b = channels(to)
  const mixed = a.map((value, index) => Math.round(value + ((b[index] ?? value) - value) * amount))
  return `#${mixed.map((value) => value.toString(16).padStart(2, '0')).join('')}`
}

export const ramp = (palette: Palette, amount: number): string =>
  amount < 0.5 ? mixHex(palette.low, palette.mid, amount * 2) : mixHex(palette.mid, palette.high, amount * 2 - 1)

export const mixPalette = (from: Palette, to: Palette, amount: number): Palette => ({
  low: mixHex(from.low, to.low, amount),
  mid: mixHex(from.mid, to.mid, amount),
  high: mixHex(from.high, to.high, amount),
  accent: mixHex(from.accent, to.accent, amount),
  twist: to.twist,
  warp: from.warp + (to.warp - from.warp) * amount,
})

export const alpha = (hex: string, amount: number): string => {
  const [r, g, b] = channels(hex)
  return `rgba(${r}, ${g}, ${b}, ${amount})`
}
