const loaded = new Map<string, HTMLImageElement>()

/** Downloads and decodes an image ahead of time so it appears instantly. */
export function preloadImage(url: string | undefined) {
  if (!url || loaded.has(url)) return
  const image = new Image()
  image.src = url
  image.decode().catch(() => loaded.delete(url)) // try again next time
  loaded.set(url, image)
}
