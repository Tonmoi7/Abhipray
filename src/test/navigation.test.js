import { describe, expect, it } from 'vitest'
import { appBasePath, appUrl } from '../lib/navigation'

describe('GitHub Pages navigation utilities', () => {
  it('creates application URLs without duplicating a base path', () => {
    window.history.replaceState({}, '', '/')
    const url = appUrl('/shop')
    expect(url).toMatch(/\/shop$/)
  })

  it('reports a valid application base path', () => {
    expect(typeof appBasePath()).toBe('string')
  })
})
