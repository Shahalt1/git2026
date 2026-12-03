const loaded = new Map<string, HTMLImageElement>()

export const preloadImage = (url: string): Promise<void> =>
  new Promise((resolve) => {
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.onload = () => {
      loaded.set(url, image)
      resolve()
    }
    image.onerror = () => resolve()
    image.src = url
  })

export const imageOf = (url: string) => loaded.get(url)
