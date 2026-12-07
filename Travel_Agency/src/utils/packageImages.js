// Destination photos (Unsplash, free licence). Used by the seed and as a fallback for packages
// still holding the old placeholder image, so existing browsers get real photos too.
const UNSPLASH = 'https://images.unsplash.com/photo-'

export const DESTINATION_PHOTOS = Object.freeze({
  lisbon: '1585208798174-6cedd86e019a',
  bali: '1558501113-b78fe1bedf02',
  chamonix: '1558380932-9f0ed72f08b9',
  marrakech: '1597212618440-806262de4f6b',
  kyoto: '1578469645742-46cae010e5d4',
  paris: '1502602898657-3e91760cbb34',
  phuket: '1589394815804-964ed0be2eb5',
  interlaken: '1571784157310-23547fa255c6',
  cappadocia: '1604156789095-3348604c0f43',
})

export const HERO_PHOTO = { id: '1534106474077-f9e9c6f5a47c', caption: 'Italian Dolomites' }

export function unsplashUrl(id, width = 1200) {
  return `${UNSPLASH}${id}?w=${width}&q=75&auto=format&fit=crop`
}

export function destinationPhoto(destination, width = 1200) {
  const id =
    DESTINATION_PHOTOS[
      String(destination ?? '')
        .trim()
        .toLowerCase()
    ]
  return id ? unsplashUrl(id, width) : ''
}

const isPlaceholder = (url) => typeof url !== 'string' || !url || url.includes('placehold.co')

/** Cover image of a package: its own image unless it is a placeholder, then the destination photo. */
export function packageImage(pkg, width = 1200) {
  const own = Array.isArray(pkg?.images) ? pkg.images[0] : ''
  if (!isPlaceholder(own)) {
    // Resize Unsplash images to what the layout needs.
    return own.startsWith(UNSPLASH)
      ? unsplashUrl(own.slice(UNSPLASH.length).split('?')[0], width)
      : own
  }
  return destinationPhoto(pkg?.destination, width)
}

const EXTRA_PHOTOS = {
  lisbon: ['1541320781377-da728298d927', '1654140221674-67dce27ebb0f'],
}

export function packageGallery(pkg, width = 1400) {
  const own = (Array.isArray(pkg?.images) ? pkg.images : []).filter(
    (url) => typeof url === 'string' && /^https?:\/\//.test(url) && !isPlaceholder(url),
  )
  const extras =
    EXTRA_PHOTOS[
      String(pkg?.destination ?? '')
        .trim()
        .toLowerCase()
    ] ?? []
  return [
    ...new Set([
      packageImage(pkg, width),
      ...own.map((url) =>
        url.startsWith(UNSPLASH)
          ? unsplashUrl(url.slice(UNSPLASH.length).split('?')[0], width)
          : url,
      ),
      ...extras.map((id) => unsplashUrl(id, width)),
    ]),
  ].filter(Boolean)
}
