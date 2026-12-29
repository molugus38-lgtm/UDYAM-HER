// Each section has exactly one original image and one new, context-matched image.
// Sources are intentionally isolated: no image is shared between businesses.
export const HERO_IMAGES = [
  {
    src: '/images/hero.jpg',
    alt: 'Woman entrepreneur reviewing her business feasibility plan on a laptop in a sunlit studio',
  },
  {
    src: '/images/hero-business-plan.jpg',
    alt: 'The same woman entrepreneur reviewing business charts and writing notes in her studio',
  },
]

export const ABOUT_IMAGES = [
  {
    src: '/images/about.jpg',
    alt: 'Two women co-founders reviewing market demand charts and product samples together',
  },
  {
    src: '/images/about-founders-charts.jpg',
    alt: 'The same two co-founders comparing business charts and product samples',
  },
]

export const STORY_IMAGE_POOLS = {
  '/images/story-spice.jpg': [
    {
      src: '/images/story-spice.jpg',
      alt: 'Priya Deshmukh presenting SpiceCraft spices and product packaging',
    },
    {
      src: '/images/story-spice-refills.jpg',
      alt: 'Priya Deshmukh filling a SpiceCraft refill pouch in her spice studio',
    },
  ],
  '/images/story-edtech.jpg': [
    {
      src: '/images/story-edtech.jpg',
      alt: 'Ananya Verma, FinSakhi founder, in her modern coworking office',
    },
    {
      src: '/images/story-finsakhi-workshop.jpg',
      alt: 'Ananya Verma leading a FinSakhi bookkeeping and business-skills workshop',
    },
  ],
  '/images/story-textiles.jpg': [
    {
      src: '/images/story-textiles.jpg',
      alt: 'Meera Krishnan presenting Loom & Leaf organic-cotton workwear in her workshop',
    },
    {
      src: '/images/story-loom-capsule.jpg',
      alt: 'Meera Krishnan presenting a Loom & Leaf workwear capsule beside her loom',
    },
  ],
}

export const IMAGE_PAIRS = [
  HERO_IMAGES,
  ABOUT_IMAGES,
  ...Object.values(STORY_IMAGE_POOLS),
]
