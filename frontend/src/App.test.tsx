import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from './App'

vi.mock('./features/landing/landingApi', () => ({
  getProfile: () =>
    Promise.resolve({
      fullName: 'Erickson Vergara',
      headline: 'Desarrollador Full Stack',
      summary: null,
      about: 'Presentación',
      photoUrl: null,
      email: 'contacto@example.com',
      location: null,
      socialLinks: [],
      available: false,
      cvUrl: null,
      careerStartYear: null,
    }),
  getTechnologies: () => Promise.resolve([]),
  getProjects: () => Promise.resolve([]),
}))

describe('App', () => {
  it('opens on the public landing page', async () => {
    render(<App />)

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Hola, soy Erickson Vergara',
      }),
    ).toBeInTheDocument()
  })
})
