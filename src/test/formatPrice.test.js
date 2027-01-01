import { describe, expect, it } from 'vitest'
import { formatPrice } from '../utils/formatPrice'

describe('formatPrice', () => {
  it('formats Indian currency amounts', () => {
    expect(formatPrice(28500)).toBe('₹28,500')
  })

  it('handles missing amounts', () => {
    expect(formatPrice()).toBe('₹0')
  })
})
