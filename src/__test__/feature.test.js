import { describe, it, expect } from 'vitest'
import { sortMenu } from '../features.js'

const items = [
  { id: 'a', price: 12, popularity: 1 },
  { id: 'b', price: 5, popularity: 3 },
  { id: 'c', price: 8, popularity: 2 },
]

describe('sortMenu', () => {
  it('sorts price from low to high', () => {
    const result = sortMenu(items, 'price-low')

    expect(result.map((item) => item.id)).toEqual(['b', 'c', 'a'])
  })

  it('sorts price from high to low', () => {
    const result = sortMenu(items, 'price-high')

    expect(result.map((item) => item.id)).toEqual(['a', 'c', 'b'])
  })

  it('sorts popularity from high to low', () => {
    const result = sortMenu(items, 'popular')

    expect(result.map((item) => item.id)).toEqual(['b', 'c', 'a'])
  })

  it('does not change the original array', () => {
    const original = [
      { id: 'a', price: 12, popularity: 1 },
      { id: 'b', price: 5, popularity: 3 },
    ]
    const before = original.map((item) => ({ ...item }))

    const result = sortMenu(original, 'price-low')

    expect(original).toEqual(before)
    expect(result).not.toBe(original)
    expect(result.map((item) => item.id)).toEqual(['b', 'a'])
  })

  it('handles an empty menu', () => {
    expect(sortMenu([], 'popular')).toEqual([])
  })
})