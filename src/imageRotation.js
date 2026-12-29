// Local, curated photography keeps the rotation reliable without third-party requests.
export const WOMEN_BUSINESS_IMAGES = [
  {
    src: '/images/hero.jpg',
    alt: 'Woman entrepreneur reviewing her business plan on a laptop',
  },
  {
    src: '/images/about.jpg',
    alt: 'Two women founders reviewing business charts and product samples',
  },
  {
    src: '/images/story-spice.jpg',
    alt: 'Woman food entrepreneur presenting her homemade product',
  },
  {
    src: '/images/story-edtech.jpg',
    alt: 'Woman business owner working in a modern office',
  },
  {
    src: '/images/story-textiles.jpg',
    alt: 'Woman textile entrepreneur in her workshop',
  },
]

function withPrimaryFirst(images, primarySrc) {
  const primary = images.find((image) => image.src === primarySrc) || images[0]
  return [primary, ...images.filter((image) => image.src !== primary.src)]
}

export const HERO_IMAGES = withPrimaryFirst(WOMEN_BUSINESS_IMAGES, '/images/hero.jpg')
export const ABOUT_IMAGES = withPrimaryFirst(WOMEN_BUSINESS_IMAGES, '/images/about.jpg')
function cycleFrom(images, primarySrc) {
  const primaryIndex = Math.max(0, images.findIndex((image) => image.src === primarySrc))
  return images.map((_, offset) => images[(primaryIndex + offset) % images.length])
}

// Different cyclic orders keep adjacent story cards visually varied while all
// cards continue to rotate on their own timers.
export const STORY_IMAGE_POOLS = Object.fromEntries(
  WOMEN_BUSINESS_IMAGES.map((image) => [image.src, cycleFrom(WOMEN_BUSINESS_IMAGES, image.src)]),
)
