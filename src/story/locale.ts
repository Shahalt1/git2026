export const LOCALES = ['en', 'es', 'pt', 'zh', 'ja'] as const

export type Locale = (typeof LOCALES)[number]

export const LOCALE_NAMES: Record<Locale, string> = { en: 'English', es: 'Español', pt: 'Português', zh: '中文', ja: '日本語' }

const REGION: Record<Locale, string> = { en: 'en-US', es: 'es-419', pt: 'pt-BR', zh: 'zh-CN', ja: 'ja-JP' }

const isLocale = (value: string | null | undefined): value is Locale => LOCALES.includes(value as Locale)

const base = (tag: string) => tag.toLowerCase().split('-')[0]

export const detectLocale = (): Locale => {
  const asked = new URLSearchParams(location.search).get('lang')?.toLowerCase()
  if (isLocale(asked)) return asked
  return navigator.languages.map(base).find(isLocale) ?? 'en'
}

export const regionOf = (locale: Locale): string =>
  locale === 'en' || locale === 'zh' ? REGION[locale] : (navigator.languages.find((tag) => base(tag) === locale && tag.includes('-')) ?? REGION[locale])

export const withLocale = (locale: Locale): string => {
  const params = new URLSearchParams(location.search)
  params.set('lang', locale)
  return `?${params}`
}
