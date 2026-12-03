import { useCallback, useState } from 'react'
import type { Palette } from '../render/theme'
import { Backdrop } from '../scene/Backdrop'
import { Still } from './Still'

export function Scene({ palette }: { palette: Palette }) {
  const [live, setLive] = useState(true)
  const fallBack = useCallback(() => setLive(false), [])

  return live ? <Backdrop palette={palette} onUnavailable={fallBack} /> : <Still palette={palette} />
}
