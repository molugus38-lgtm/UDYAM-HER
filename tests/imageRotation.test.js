import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { ABOUT_IMAGES, HERO_IMAGES, STORY_IMAGE_POOLS, WOMEN_BUSINESS_IMAGES } from '../src/imageRotation.js'

test('rotating image pools use complete local women-business photography', () => {
  assert.equal(WOMEN_BUSINESS_IMAGES.length, 5)
  for (const image of WOMEN_BUSINESS_IMAGES) {
    assert.ok(image.alt)
    assert.ok(existsSync(resolve('public', image.src.replace(/^\//, ''))), `Missing ${image.src}`)
  }
  for (const pool of [HERO_IMAGES, ABOUT_IMAGES, ...Object.values(STORY_IMAGE_POOLS)]) {
    assert.equal(pool.length, WOMEN_BUSINESS_IMAGES.length)
    assert.equal(new Set(pool.map((image) => image.src)).size, pool.length)
  }
  for (const [primarySrc, pool] of Object.entries(STORY_IMAGE_POOLS)) assert.equal(pool[0].src, primarySrc)
})
