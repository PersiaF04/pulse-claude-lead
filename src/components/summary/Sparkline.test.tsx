import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { Sparkline } from './Sparkline'

afterEach(cleanup)

describe('Sparkline', () => {
  it('renders a path and a trend label for values', () => {
    const { container } = render(<Sparkline values={[3, null, 4, 5]} label="Mood" />)
    expect(container.querySelector('path')?.getAttribute('d')).toMatch(/^M.*M/)
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('trending up')
    expect(container.querySelector('circle')).toBeTruthy()
  })

  it('handles all-null', () => {
    const { container } = render(<Sparkline values={[null, null]} label="Mood" />)
    expect(container.querySelector('path')).toBeNull()
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('No mood data')
  })
})
