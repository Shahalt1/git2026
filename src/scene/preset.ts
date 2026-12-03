import type { PresetConfig } from 'shaders/core'
import { INK, type Palette } from '../render/theme'

export const ECHO = 'echo'

export const echoProps = (palette: Palette) => ({
  base: INK,
  low: palette.low,
  mid: palette.mid,
  high: palette.high,
  twist: palette.twist,
  warp: palette.warp,
})

export const scenePreset = (palette: Palette): PresetConfig => ({
  components: [
    { type: 'Echo', id: ECHO, props: echoProps(palette) },
    { type: 'FilmGrain', id: 'grain', props: { strength: 0.22, bias: 1 } },
  ],
})
