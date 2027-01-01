import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'

vi.mock('../lib/supabase', () => ({
  supabase: null,
  supabaseConfigured: false,
}))

import App from '../App'

describe('application routing', () => {
  it('renders the login page', async () => {
    render(<MemoryRouter initialEntries={['/login']}><App /></MemoryRouter>)
    expect(await screen.findByText('Welcome back')).toBeInTheDocument()
  })

  it('renders a real not-found state', async () => {
    render(<MemoryRouter initialEntries={['/missing-route']}><App /></MemoryRouter>)
    expect(await screen.findByText('Page not found')).toBeInTheDocument()
  })

  it('protects the customer account route', async () => {
    render(<MemoryRouter initialEntries={['/account/orders']}><App /></MemoryRouter>)
    expect(await screen.findByText('Welcome back')).toBeInTheDocument()
  })
})
