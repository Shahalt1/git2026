import '@fontsource-variable/unbounded'
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import { FONT } from './theme'

const FACES = [`800 80px ${FONT.display}`, `400 40px ${FONT.text}`, `500 40px ${FONT.text}`, `600 40px ${FONT.mono}`, `500 40px ${FONT.mono}`, `400 40px ${FONT.mono}`]

export const fontsReady = (): Promise<unknown> => Promise.all(FACES.map((face) => document.fonts.load(face)))
