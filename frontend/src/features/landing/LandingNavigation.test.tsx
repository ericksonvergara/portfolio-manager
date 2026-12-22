import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LandingFooter, LandingHeader } from './LandingNavigation'

/** Stand-in for IntersectionObserver: the test decides which section crosses the screen. */
class FakeObserver {
  static instances: FakeObserver[] = []
  readonly observed: Element[] = []
  private readonly callback: IntersectionObserverCallback

  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback
    FakeObserver.instances.push(this)
  }

  observe(element: Element) {
    this.observed.push(element)
  }

  disconnect() {}

  show(id: string, visible: boolean) {
    const target = this.observed.find((element) => element.id === id)
    if (!target) throw new Error(`${id} is not observed`)
    this.callback(
      [{ target, isIntersecting: visible } as IntersectionObserverEntry],
      this as unknown as IntersectionObserver,
    )
  }
}

function renderHeaderWithSections() {
  render(
    <>
      <LandingHeader brand="Erickson Vergara" />
      {['sobre-mi', 'tecnologias', 'portafolio', 'contacto'].map((id) => (
        <section key={id} id={id} />
      ))}
    </>,
  )
}

afterEach(() => {
  vi.unstubAllGlobals()
  FakeObserver.instances = []
})

describe('LandingHeader', () => {
  it('shows the brand, the sections and the shortcut to the contact form', () => {
    render(<LandingHeader brand="Erickson Vergara" />)

    expect(
      screen.getByRole('link', { name: /Erickson Vergara/ }),
    ).toHaveAttribute('href', '#inicio')
    const nav = screen.getByRole('navigation', { name: 'Secciones' })
    expect(
      within(nav)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(['Sobre mí', 'Tecnologías', 'Portafolio', 'Contacto'])
    expect(screen.getByRole('link', { name: 'Hablemos' })).toHaveAttribute(
      'href',
      '#contacto',
    )
    expect(
      screen.getByRole('link', { name: 'Saltar al contenido' }),
    ).toHaveAttribute('href', '#contenido')
  })

  it('highlights the section on screen', () => {
    vi.stubGlobal('IntersectionObserver', FakeObserver)
    renderHeaderWithSections()
    const observer = FakeObserver.instances[0]

    act(() => observer.show('tecnologias', true))
    expect(screen.getByRole('link', { name: 'Tecnologías' })).toHaveAttribute(
      'aria-current',
      'location',
    )
    expect(screen.getByRole('link', { name: 'Sobre mí' })).not.toHaveAttribute(
      'aria-current',
    )

    act(() => {
      observer.show('tecnologias', false)
      observer.show('portafolio', true)
    })
    expect(screen.getByRole('link', { name: 'Portafolio' })).toHaveAttribute(
      'aria-current',
      'location',
    )
    expect(
      screen.getByRole('link', { name: 'Tecnologías' }),
    ).not.toHaveAttribute('aria-current')

    // Back at the top: no section is highlighted.
    act(() => observer.show('portafolio', false))
    expect(
      within(screen.getByRole('navigation', { name: 'Secciones' }))
        .getAllByRole('link')
        .filter((link) => link.hasAttribute('aria-current')),
    ).toHaveLength(0)
  })

  it('observes only the sections that are on the page', () => {
    vi.stubGlobal('IntersectionObserver', FakeObserver)
    render(
      <>
        <LandingHeader brand="Erickson Vergara" />
        <section id="tecnologias" />
      </>,
    )

    expect(FakeObserver.instances[0].observed.map((s) => s.id)).toEqual([
      'tecnologias',
    ])
  })

  it('opens and closes the menu of small screens', async () => {
    const user = userEvent.setup()
    render(<LandingHeader brand="Erickson Vergara" />)

    const toggle = screen.getByRole('button', { name: 'Abrir menú' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    const menu = document.getElementById(toggle.getAttribute('aria-controls')!)
    expect(menu).toHaveClass('hidden')

    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(toggle).toHaveAccessibleName('Cerrar menú')
    expect(menu).not.toHaveClass('hidden')

    // Choosing a section closes the menu.
    await user.click(screen.getByRole('link', { name: 'Portafolio' }))
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(menu).toHaveClass('hidden')
  })

  it('closes the menu with Escape and gives the focus back to its button', async () => {
    const user = userEvent.setup()
    render(<LandingHeader brand="Erickson Vergara" />)

    const toggle = screen.getByRole('button', { name: 'Abrir menú' })
    await user.click(toggle)
    await user.tab()
    expect(screen.getByRole('link', { name: 'Sobre mí' })).toHaveFocus()

    await user.keyboard('{Escape}')
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveFocus()
  })
})

describe('LandingFooter', () => {
  it('links to the sections and back to the top', () => {
    render(<LandingFooter owner="Erickson Vergara" />)

    const nav = screen.getByRole('navigation', { name: 'Pie de página' })
    expect(
      within(nav)
        .getAllByRole('link')
        .map((link) => link.getAttribute('href')),
    ).toEqual(['#sobre-mi', '#tecnologias', '#portafolio', '#contacto'])
    expect(screen.getByRole('link', { name: 'Volver arriba' })).toHaveAttribute(
      'href',
      '#inicio',
    )
  })

  it('keeps the owner and the attribution of the country database', () => {
    render(<LandingFooter owner="Erickson Vergara" />)

    expect(
      screen.getByText(`© ${new Date().getFullYear()} Erickson Vergara`),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'IP Geolocation by DB-IP' }),
    ).toHaveAttribute('href', 'https://db-ip.com')
  })
})
