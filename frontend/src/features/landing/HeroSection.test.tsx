import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Profile } from './landingApi'
import { HeroSection } from './LandingSections'

const PROFILE: Profile = {
  fullName: 'Erickson Vergara',
  headline: 'Desarrollador Full Stack',
  summary: 'Creo aplicaciones web rápidas y seguras.',
  about: 'Presentación.',
  photoUrl: '/demo/profile.svg',
  email: 'contacto@example.com',
  location: 'Colombia',
  socialLinks: [
    { platform: 'GITHUB', url: 'https://github.com/ericksonvergara' },
    { platform: 'LINKEDIN', url: 'https://www.linkedin.com/in/example' },
  ],
  available: false,
  cvUrl: null,
  careerStartYear: null,
}

function renderHero(profile: Partial<Profile> = {}) {
  return render(<HeroSection profile={{ ...PROFILE, ...profile }} />)
}

describe('HeroSection (HU033)', () => {
  it('greets with the name, the headline and the summary', () => {
    renderHero()

    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading).toHaveAccessibleName('Hola, soy Erickson Vergara')
    expect(
      screen.getByRole('region', { name: 'Hola, soy Erickson Vergara' }),
    ).toBeInTheDocument()
    // The blinking cursor is decoration only.
    expect(heading.querySelector('.hero-cursor')).toHaveAttribute(
      'aria-hidden',
      'true',
    )
    expect(screen.getByText('Desarrollador Full Stack')).toBeInTheDocument()
    expect(
      screen.getByText('Creo aplicaciones web rápidas y seguras.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Colombia')).toBeInTheDocument()
  })

  it('leaves out the summary and the location when they are not set', () => {
    renderHero({ summary: null, location: null })

    expect(
      screen.queryByText('Creo aplicaciones web rápidas y seguras.'),
    ).not.toBeInTheDocument()
    expect(screen.queryByText('Colombia')).not.toBeInTheDocument()
  })

  it('links to the projects and offers the CV only when it is published', () => {
    const { unmount } = renderHero()

    expect(
      screen.getByRole('link', { name: 'Ver mis proyectos' }),
    ).toHaveAttribute('href', '#portafolio')
    expect(
      screen.queryByRole('link', { name: 'Descargar CV' }),
    ).not.toBeInTheDocument()
    unmount()

    renderHero({ cvUrl: '/uploads/cv.pdf' })
    const cv = screen.getByRole('link', { name: 'Descargar CV' })
    expect(cv).toHaveAttribute('href', '/uploads/cv.pdf')
    // Saved with a readable name instead of the random one of the server.
    expect(cv).toHaveAttribute('download', 'CV Erickson Vergara.pdf')
  })

  it('shows the availability badge only when the owner is available (HU035)', () => {
    const { unmount } = renderHero()
    expect(
      screen.queryByText('Disponible para nuevos proyectos'),
    ).not.toBeInTheDocument()
    unmount()

    renderHero({ available: true })
    expect(
      screen.getByText('Disponible para nuevos proyectos'),
    ).toBeInTheDocument()
  })

  it('shows the social networks as icon buttons', () => {
    renderHero()

    const links = within(
      screen.getByRole('list', { name: 'Redes sociales' }),
    ).getAllByRole('link')
    expect(links.map((link) => link.getAttribute('aria-label'))).toEqual([
      'GitHub',
      'LinkedIn',
    ])
    expect(links[0]).toHaveAttribute(
      'href',
      'https://github.com/ericksonvergara',
    )
    expect(links[0]).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('shows the photo, or the initials when there is none', () => {
    const { unmount } = renderHero()
    expect(
      screen.getByRole('img', { name: 'Fotografía de Erickson Vergara' }),
    ).toHaveAttribute('src', '/demo/profile.svg')
    unmount()

    renderHero({ photoUrl: null })
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.getByText('EV')).toBeInTheDocument()
  })

  it('invites to scroll down to the next section', () => {
    renderHero()

    expect(
      screen.getByRole('link', { name: 'Desliza para ir a Sobre mí' }),
    ).toHaveAttribute('href', '#sobre-mi')
  })

  it('shows the professional figures that have data (HU034)', () => {
    const { unmount } = render(
      <HeroSection
        profile={{ ...PROFILE, careerStartYear: new Date().getFullYear() - 6 }}
        projectCount={4}
        technologyCount={0}
      />,
    )

    const stats = screen.getByRole('group', {
      name: 'Indicadores profesionales',
    })
    expect(within(stats).getByText('Años de experiencia')).toBeInTheDocument()
    expect(within(stats).getByText('6')).toBeInTheDocument()
    expect(within(stats).getByText('Proyectos publicados')).toBeInTheDocument()
    expect(within(stats).getByText('4')).toBeInTheDocument()
    expect(within(stats).queryByText('Tecnologías')).not.toBeInTheDocument()
    unmount()

    renderHero()
    expect(
      screen.queryByRole('group', { name: 'Indicadores profesionales' }),
    ).not.toBeInTheDocument()
  })
})
