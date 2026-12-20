import { describe, expect, it } from 'vitest'
import { sortMenuItems } from '../features.js'

describe('sortMenuItems', () => {
  const items = [
    { id: 'medium', price: 5, popularity: 3 },
    { id: 'cheap', price: 2, popularity: 1 },
    { id: 'popular', price: 8, popularity: 9 },
  ]

  it('sorts menu items by ascending or descending price', () => {
    expect(sortMenuItems(items, 'price-low').map((item) => item.id)).toEqual([
      'cheap',
      'medium',
      'popular',
    ])
    expect(sortMenuItems(items, 'price-high').map((item) => item.id)).toEqual([
      'popular',
      'medium',
      'cheap',
    ])
  })

  it('sorts by popularity by default', () => {
    expect(sortMenuItems(items, 'popular').map((item) => item.id)).toEqual([
      'popular',
      'medium',
      'cheap',
    ])
  })

  it('handles empty menus and missing popularity without mutating input', () => {
    const itemsWithoutPopularity = [
      { id: 'unscored', price: 3 },
      { id: 'scored', price: 4, popularity: 2 },
    ]

    expect(sortMenuItems([], 'popular')).toEqual([])
    expect(sortMenuItems(itemsWithoutPopularity, 'popular').map((item) => item.id))
      .toEqual(['scored', 'unscored'])
    expect(itemsWithoutPopularity.map((item) => item.id)).toEqual([
      'unscored',
      'scored',
    ])
  })
})
