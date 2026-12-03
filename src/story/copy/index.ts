import type { Locale } from '../locale'
import { en } from './en'
import { es } from './es'
import { ja } from './ja'
import { pt } from './pt'
import type { Copy } from './types'
import { zh } from './zh'

export type { Copy } from './types'

export const COPY: Record<Locale, Copy> = { en, es, pt, zh, ja }
