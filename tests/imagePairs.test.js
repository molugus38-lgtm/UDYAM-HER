import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { IMAGE_PAIRS, STORY_IMAGE_POOLS } from '../src/imagePairs.js'

test('each image section has one original and one unique context-matched image', () => {
  assert.equal(IMAGE_PAIRS.length, 5)
  const sources = []
  for (const pair of IMAGE_PAIRS) {
    assert.equal(pair.length, 2, 'each section must contain exactly two images')
    for (const image of pair) {
      assert.ok(image.alt)
      assert.ok(existsSync(resolve('public', image.src.replace(/^\//, ''))), `Missing ${image.src}`)
      sources.push(image.src)
    }
  }
  assert.equal(new Set(sources).size, sources.length, 'no business image may be reused across sections')
  for (const [originalSrc, pair] of Object.entries(STORY_IMAGE_POOLS)) assert.equal(pair[0].src, originalSrc)
})
