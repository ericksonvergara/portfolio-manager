import { render, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Technology } from './landingApi'
import { TechnologiesSection } from './LandingSections'
import { logoKey, technologyLogo } from './technologyLogos'

const TECHNOLOGIES: Technology[] = [
  { id: 1, name: 'Java', category: 'BACKEND', level: 'ADVANCED' },
  { id: 2, name: 'Spring Boot', category: 'BACKEND', level: 'INTERMEDIATE' },
  { id: 3, name: 'React', category: 'FRONTEND', level: 'BASIC' },
  { id: 4, name: 'Zig', category: 'TOOLS', level: null },
]

function card(name: string) {
  return screen.getByText(name).closest('li')!
}

describe('TechnologiesSection (HU036)', () => {
  it('groups the cards by category, in the order of the categories', () => {
    render(<TechnologiesSection technologies={TECHNOLOGIES} />)

    const section = screen.getByRole('region', { name: 'Tecnologías' })
    expect(
      within(section)
        .getAllByRole('heading', { level: 3 })
        .map((h) => h.textContent),
    ).toEqual(['Backend', 'Frontend', 'Herramientas'])
    const backend = within(section)
      .getByRole('heading', { name: 'Backend' })
      .closest('div')!
    expect(within(backend).getAllByRole('listitem')).toHaveLength(2)
  })

  it('shows the logo of a known technology and the initial of an unknown one', async () => {
    render(<TechnologiesSection technologies={TECHNOLOGIES} />)

    // The logos load in their own chunk: until then no tile shows anything.
    expect(within(card('Zig')).queryByText('Z')).not.toBeInTheDocument()
    await waitFor(() =>
      expect(card('Java').querySelector('svg path')).toHaveAttribute(
        'd',
        technologyLogo('Java'),
      ),
    )
    const zig = card('Zig')
    expect(zig.querySelector('svg')).toBeNull()
    expect(within(zig).getByText('Z')).toBeInTheDocument()
  })

  it('shows the level with its name, and nothing when there is none', async () => {
    render(<TechnologiesSection technologies={TECHNOLOGIES} />)
    await within(card('Zig')).findByText('Z')

    expect(within(card('Java')).getByText('Avanzado')).toBeInTheDocument()
    expect(
      within(card('Spring Boot')).getByText('Intermedio'),
    ).toBeInTheDocument()
    expect(within(card('React')).getByText('Básico')).toBeInTheDocument()
    expect(card('Zig')).toHaveTextContent(/^ZZig$/)
  })

  it('invites to come back later when the catalog is empty', () => {
    render(<TechnologiesSection technologies={[]} />)

    expect(
      screen.getByText(
        'Pronto verás aquí las tecnologías con las que trabajo.',
      ),
    ).toBeInTheDocument()
  })
})

describe('technologyLogos', () => {
  it('matches the name ignoring case, spaces, dots and accents', () => {
    expect(logoKey('Spring Boot')).toBe('springboot')
    expect(logoKey('Node.js')).toBe('nodejs')
    expect(logoKey(' Tailwind CSS ')).toBe('tailwindcss')
    expect(technologyLogo('node.js')).toBe(technologyLogo('Node JS'))
    expect(technologyLogo('PostgreSQL')).toBe(technologyLogo('postgres'))
  })

  it('has no logo for an unknown technology', () => {
    expect(technologyLogo('Zig')).toBeNull()
    expect(technologyLogo('')).toBeNull()
  })
})
