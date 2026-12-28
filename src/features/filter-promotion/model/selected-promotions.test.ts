import { describe, expect, it } from 'vitest'
import { toggledPromotions } from './selected-promotions'

describe('toggledPromotions', () => {
  it('adds and removes a promotion', () => {
    expect(toggledPromotions(['a'], 'b', ['a', 'b'])).toEqual(['a', 'b'])
    expect(toggledPromotions(['a', 'b'], 'b', ['a', 'b'])).toEqual(['a'])
  })

  it('forgets promotions the branch no longer offers once no offered one is selected', () => {
    expect(toggledPromotions(['a', 'expired'], 'a', ['a', 'b'])).toEqual([])
    expect(toggledPromotions(['a', 'b', 'expired'], 'a', ['a', 'b'])).toEqual(['b', 'expired'])
  })
})
