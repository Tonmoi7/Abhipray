import { beforeEach, describe, expect, it, vi } from 'vitest'

const { invoke } = vi.hoisted(() => ({ invoke: vi.fn() }))

vi.mock('../lib/supabase', () => ({
  supabase: {
    functions: { invoke },
  },
}))

import { placeCodOrder } from '../services/orderService'

describe('placeCodOrder', () => {
  beforeEach(() => {
    invoke.mockReset()
  })

  it('returns a confirmed order from place-order', async () => {
    invoke.mockResolvedValueOnce({ data: { order: { id: 'order-1' } }, error: null })
    await expect(placeCodOrder({ items: [] })).resolves.toEqual({ id: 'order-1' })
    expect(invoke).toHaveBeenCalledWith('place-order', { body: { items: [] } })
  })

  it('falls back to the existing create-order function', async () => {
    invoke
      .mockResolvedValueOnce({ data: null, error: { message: '404' } })
      .mockResolvedValueOnce({ data: { order: { id: 'order-2' } }, error: null })
    await expect(placeCodOrder({ items: [] })).resolves.toEqual({ id: 'order-2' })
    expect(invoke).toHaveBeenNthCalledWith(2, 'create-order', { body: { items: [] } })
  })
})
