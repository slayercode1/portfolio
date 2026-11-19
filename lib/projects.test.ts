import { describe, expect, test } from 'bun:test'
import { isFeatured } from '@/lib/projects'

function featuredIndexes(total: number) {
  return Array.from({ length: total }, (_, index) => index).filter((index) => isFeatured(index, total))
}

describe('isFeatured', () => {
  test('met en avant le seul projet', () => {
    expect(featuredIndexes(1)).toEqual([0])
  })

  test('met en avant le premier et le dernier, seul sur sa ligne, pour 2 projets', () => {
    expect(featuredIndexes(2)).toEqual([0, 1])
  })

  test('met en avant le premier seulement pour 3 projets', () => {
    expect(featuredIndexes(3)).toEqual([0])
  })

  test('met en avant le premier et le dernier pour 4 projets', () => {
    expect(featuredIndexes(4)).toEqual([0, 3])
  })

  test('met en avant le premier seulement pour 5 projets', () => {
    expect(featuredIndexes(5)).toEqual([0])
  })
})
