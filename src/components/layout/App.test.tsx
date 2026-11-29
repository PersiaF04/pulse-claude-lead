import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import App from '../../App'

describe('App', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => { cleanup(); window.history.pushState(null, '', '/') })

  it('renders the seeded board with the primary button', () => {
    render(<App />)
    expect(screen.getByRole('button', { name: 'Add my check-in' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Today' })).toHaveAttribute('aria-current', 'page')
  })

  it('shows the 404 for an unknown path', () => {
    window.history.pushState(null, '', '/nope')
    render(<App />)
    expect(screen.getByRole('heading', { name: /couldn't find that page/i })).toBeInTheDocument()
  })
})
