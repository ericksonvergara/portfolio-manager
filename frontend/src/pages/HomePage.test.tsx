import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AxiosError, type AxiosResponse } from 'axios'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type {
  Profile,
  ProjectCard,
  Technology,
} from '../features/landing/landingApi'
import { HomePage } from './HomePage'

/* Plain functions instead of vi.fn(), for the same reason as in LoginPage.test.tsx. */
const landingApi = vi.hoisted(() => ({
  profile: (): Promise<Profile> => Promise.reject(new Error('not set')),
  technologies: (): Promise<Technology[]> => Promise.resolve([]),
  projects: (): Promise<ProjectCard[]> => Promise.resolve([]),
  searches: [] as string[],
  search: (): Promise<ProjectCard[]> => Promise.resolve([]),
}))

vi.mock('../features/landing/landingApi', () => ({
  getProfile: () => landingApi.profile(),
  getTechnologies: () => landingApi.technologies(),
  getProjects: ({
    search,
    category,
  }: { search?: string; category?: string | null } = {}) => {
    if (!search && !category) return landingApi.projects()
    landingApi.searches.push([search, category].filter(Boolean).join('|'))
    return landingApi.search()
  },
}))

function renderHome() {
  render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>,
  )
}

const PROJECTS: ProjectCard[] = [
  {
    slug: 'portfolio-manager',
    name: 'Portfolio Manager',
    shortDescription: 'Portafolio con panel administrativo seguro.',
    coverImageUrl: '/demo/projects/portfolio-manager.svg',
    projectUrl: 'https://example.com',
    repositoryUrl: 'https://github.com/ericksonvergara/portfolio-manager',
    featured: true,
    technologies: ['Java', 'Spring Boot', 'React'],
  },
  {
    slug: 'agenda-de-citas',
    name: 'Agenda de Citas',
    shortDescription: 'Reserva de citas en línea.',
    coverImageUrl: '/demo/projects/agenda-de-citas.svg',
    projectUrl: null,
    repositoryUrl: null,
    featured: false,
    technologies: [],
  },
]

const PROFILE: Profile = {
  fullName: 'Erickson Vergara',
  headline: 'Desarrollador Full Stack',
  summary: 'Creo aplicaciones web rápidas y seguras.',
  about: 'Construyo aplicaciones web de extremo a extremo.',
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

const TECHNOLOGIES: Technology[] = [
  { id: 1, name: 'Java', category: 'BACKEND', level: 'ADVANCED' },
  { id: 2, name: 'React', category: 'FRONTEND', level: 'INTERMEDIATE' },
  { id: 3, name: 'Spring Boot', category: 'BACKEND', level: null },
]

function httpError(status: number) {
  return new AxiosError(
    'Request failed',
    'ERR_BAD_REQUEST',
    undefined,
    undefined,
    {
      status,
    } as AxiosResponse,
  )
}

beforeEach(() => {
  landingApi.profile = () => Promise.resolve(PROFILE)
  landingApi.technologies = () => Promise.resolve(TECHNOLOGIES)
  landingApi.projects = () => Promise.resolve(PROJECTS)
  landingApi.searches = []
  landingApi.search = () => Promise.resolve([])
})

describe('HomePage projects (HU002)', () => {
  it('shows a card for every published project', async () => {
    renderHome()

    const portfolio = await screen.findByRole('region', { name: 'Portafolio' })
    const cards = within(portfolio).getAllByRole('article')
    expect(cards).toHaveLength(2)

    const first = within(cards[0])
    expect(
      first.getByRole('heading', { name: 'Portfolio Manager' }),
    ).toBeInTheDocument()
    expect(
      first.getByText('Portafolio con panel administrativo seguro.'),
    ).toBeInTheDocument()
    expect(first.getByText('Destacado')).toBeInTheDocument()
    expect(
      within(
        first.getByRole('list', { name: 'Tecnologías de Portfolio Manager' }),
      )
        .getAllByRole('listitem')
        .map((li) => li.textContent),
    ).toEqual(['Java', 'Spring Boot', 'React'])
    expect(
      within(portfolio).getByRole('img', {
        name: 'Imagen del proyecto Portfolio Manager',
      }),
    ).toHaveAttribute('src', '/demo/projects/portfolio-manager.svg')
  })

  it('links each card to its detail page and its repository', async () => {
    renderHome()

    const portfolio = await screen.findByRole('region', { name: 'Portafolio' })
    expect(
      within(portfolio).getByRole('link', {
        name: 'Ver proyecto Portfolio Manager',
      }),
    ).toHaveAttribute('href', '/proyectos/portfolio-manager')

    const repository = within(portfolio).getByRole('link', {
      name: 'Repositorio de Portfolio Manager',
    })
    expect(repository).toHaveAttribute(
      'href',
      'https://github.com/ericksonvergara/portfolio-manager',
    )
    expect(repository).toHaveAttribute('target', '_blank')
  })

  it('opens the published project from an external link icon (HU037)', async () => {
    renderHome()

    const portfolio = await screen.findByRole('region', { name: 'Portafolio' })
    const site = within(portfolio).getByRole('link', {
      name: 'Abrir Portfolio Manager publicado (pestaña nueva)',
    })
    expect(site).toHaveAttribute('href', 'https://example.com')
    expect(site).toHaveAttribute('target', '_blank')
    expect(site).toHaveAttribute('rel', 'noopener noreferrer')
    // Agenda de Citas is not published anywhere yet.
    expect(
      within(portfolio).queryByRole('link', {
        name: 'Abrir Agenda de Citas publicado (pestaña nueva)',
      }),
    ).not.toBeInTheDocument()
  })

  it('keeps the featured projects first, with their badge (HU037)', async () => {
    renderHome()

    const portfolio = await screen.findByRole('region', { name: 'Portafolio' })
    const cards = within(portfolio).getAllByRole('article')
    expect(
      cards.map((card) => within(card).getByRole('heading').textContent),
    ).toEqual(['Portfolio Manager', 'Agenda de Citas'])
    expect(within(cards[0]).getByText('Destacado')).toBeInTheDocument()
    expect(within(cards[1]).queryByText('Destacado')).not.toBeInTheDocument()
  })

  it('hides the repository button when the project has none', async () => {
    renderHome()

    const portfolio = await screen.findByRole('region', { name: 'Portafolio' })
    expect(
      within(portfolio).getByRole('link', {
        name: 'Ver proyecto Agenda de Citas',
      }),
    ).toBeInTheDocument()
    expect(
      within(portfolio).queryByRole('link', {
        name: 'Repositorio de Agenda de Citas',
      }),
    ).not.toBeInTheDocument()
  })

  it('shows an empty state when nothing is published yet', async () => {
    landingApi.projects = () => Promise.resolve([])
    renderHome()

    const portfolio = await screen.findByRole('region', { name: 'Portafolio' })
    expect(
      within(portfolio).getByText('Los proyectos publicados aparecerán aquí.'),
    ).toBeInTheDocument()
    expect(within(portfolio).queryByRole('article')).not.toBeInTheDocument()
  })
})

describe('HomePage (HU001)', () => {
  it('shows the personal presentation and photo without logging in', async () => {
    renderHome()

    expect(screen.getByRole('status')).toHaveTextContent(
      'Cargando portafolio...',
    )
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Hola, soy Erickson Vergara',
      }),
    ).toBeInTheDocument()
    expect(screen.getByText('Desarrollador Full Stack')).toBeInTheDocument()
    expect(
      screen.getByRole('img', { name: 'Fotografía de Erickson Vergara' }),
    ).toHaveAttribute('src', '/demo/profile.svg')
    expect(
      screen.getByText('Construyo aplicaciones web de extremo a extremo.'),
    ).toBeInTheDocument()
  })

  it('groups the technologies by category', async () => {
    renderHome()

    const section = await screen.findByRole('region', { name: 'Tecnologías' })
    const backend = within(section)
      .getByRole('heading', { name: 'Backend' })
      .closest('div')!
    expect(
      within(backend)
        .getAllByRole('listitem')
        .map((li) => li.textContent),
    ).toEqual(['JavaAvanzado', 'Spring Boot'])
    expect(within(section).getByText('React')).toBeInTheDocument()
    expect(
      within(section).queryByRole('heading', { name: 'Móvil' }),
    ).not.toBeInTheDocument()
  })

  it('links the social networks and the contact email', async () => {
    renderHome()

    const contact = await screen.findByRole('region', { name: 'Contacto' })
    expect(
      within(contact).getByRole('link', { name: 'contacto@example.com' }),
    ).toHaveAttribute('href', 'mailto:contacto@example.com')

    const github = within(contact).getByRole('link', { name: 'GitHub' })
    expect(github).toHaveAttribute('href', 'https://github.com/ericksonvergara')
    expect(github).toHaveAttribute('target', '_blank')
    expect(github).toHaveAttribute('rel', 'noopener noreferrer')
    expect(
      within(contact).getByRole('link', { name: 'LinkedIn' }),
    ).toBeInTheDocument()
  })

  it('offers navigation to every section', async () => {
    renderHome()

    const nav = await screen.findByRole('navigation', { name: 'Secciones' })
    expect(
      within(nav)
        .getAllByRole('link')
        .map((link) => link.getAttribute('href')),
    ).toEqual(['#sobre-mi', '#tecnologias', '#portafolio', '#contacto'])
  })

  it('invites to get in touch before the footer and leads to the contact form (HU038)', async () => {
    const user = userEvent.setup()
    renderHome()

    const cta = await screen.findByRole('region', {
      name: 'Construyamos algo increíble juntos',
    })
    // The banner is the last block of the page, right before the footer.
    expect(cta.nextElementSibling).toBeNull()
    expect(cta.parentElement?.nextElementSibling).toBe(
      screen.getByRole('contentinfo'),
    )
    const button = within(cta).getByRole('link', { name: 'Ponte en contacto' })
    expect(button).toHaveAttribute('href', '#contacto')

    await user.click(button)
    await waitFor(() => expect(screen.getByLabelText(/^Nombre/)).toHaveFocus())
  })

  it('shows a placeholder while the profile is not set up', async () => {
    landingApi.profile = () => Promise.reject(httpError(404))
    renderHome()

    expect(
      await screen.findByRole('heading', {
        name: 'Portafolio en construcción',
      }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('region', { name: 'Contacto' }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('link', { name: 'Ponte en contacto' }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('region', { name: 'Tecnologías' }),
    ).toBeInTheDocument()
  })

  it('lets the visitor retry when the server is unreachable', async () => {
    landingApi.profile = () =>
      Promise.reject(new AxiosError('Network Error', 'ERR_NETWORK'))
    renderHome()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudo cargar el portafolio.',
    )

    landingApi.profile = () => Promise.resolve(PROFILE)
    await userEvent
      .setup()
      .click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Hola, soy Erickson Vergara',
      }),
    ).toBeInTheDocument()
  })
})

describe('HomePage project search (HU004)', () => {
  it('shows the projects that the server finds by name or technology', async () => {
    landingApi.search = () => Promise.resolve([PROJECTS[0]])
    const user = userEvent.setup()
    renderHome()
    const portfolio = await screen.findByRole('region', { name: 'Portafolio' })
    await user.type(
      within(portfolio).getByRole('searchbox', { name: 'Buscar proyectos' }),
      'spring',
    )

    expect(
      await within(portfolio).findByText(
        '1 proyecto encontrado para «spring».',
      ),
    ).toBeInTheDocument()
    expect(within(portfolio).getAllByRole('article')).toHaveLength(1)
    expect(
      within(portfolio).getByRole('heading', { name: 'Portfolio Manager' }),
    ).toBeInTheDocument()
    // The request waits until the visitor stops typing: one search, not one per key.
    expect(landingApi.searches).toEqual(['spring'])
  })

  it('explains when nothing matches and clears the search', async () => {
    const user = userEvent.setup()
    renderHome()
    const portfolio = await screen.findByRole('region', { name: 'Portafolio' })
    const box = within(portfolio).getByRole('searchbox', {
      name: 'Buscar proyectos',
    })
    await user.type(box, 'python')

    expect(
      await within(portfolio).findByText(/No hay proyectos para «python»/),
    ).toBeInTheDocument()
    expect(within(portfolio).queryAllByRole('article')).toHaveLength(0)

    await user.click(within(portfolio).getByRole('button', { name: 'Limpiar' }))
    expect(box).toHaveValue('')
    expect(within(portfolio).getAllByRole('article')).toHaveLength(2)
  })

  it('tells the visitor when the search fails', async () => {
    landingApi.search = () => Promise.reject(httpError(500))
    const user = userEvent.setup()
    renderHome()
    const portfolio = await screen.findByRole('region', { name: 'Portafolio' })
    await user.type(
      within(portfolio).getByRole('searchbox', { name: 'Buscar proyectos' }),
      'java',
    )

    expect(await within(portfolio).findByRole('alert')).toHaveTextContent(
      'No se pudo completar la búsqueda',
    )
  })

  it('hides the search while nothing is published', async () => {
    landingApi.projects = () => Promise.resolve([])
    renderHome()
    const portfolio = await screen.findByRole('region', { name: 'Portafolio' })

    expect(within(portfolio).queryByRole('searchbox')).not.toBeInTheDocument()
  })
})

describe('HomePage project filters (HU005)', () => {
  it('filters by the kind of project and combines it with the search', async () => {
    landingApi.search = () => Promise.resolve([PROJECTS[0]])
    const user = userEvent.setup()
    renderHome()
    const portfolio = await screen.findByRole('region', { name: 'Portafolio' })
    const filters = within(portfolio).getByRole('group', {
      name: 'Filtrar por tipo de proyecto',
    })
    expect(
      within(filters)
        .getAllByRole('button')
        .map((b) => b.textContent),
    ).toEqual([
      'Todos',
      'Backend',
      'Frontend',
      'Full Stack',
      'Móvil',
      'DevOps',
      'IA',
    ])
    expect(
      within(filters).getByRole('button', { name: 'Todos' }),
    ).toHaveAttribute('aria-pressed', 'true')

    await user.click(
      within(filters).getByRole('button', { name: 'Full Stack' }),
    )
    expect(
      await within(portfolio).findByText(
        '1 proyecto encontrado de tipo Full Stack.',
      ),
    ).toBeInTheDocument()
    expect(
      within(filters).getByRole('button', { name: 'Full Stack' }),
    ).toHaveAttribute('aria-pressed', 'true')

    await user.type(
      within(portfolio).getByRole('searchbox', { name: 'Buscar proyectos' }),
      'react',
    )
    expect(
      await within(portfolio).findByText(
        '1 proyecto encontrado para «react» de tipo Full Stack.',
      ),
    ).toBeInTheDocument()
    expect(landingApi.searches).toEqual(['FULL_STACK', 'react|FULL_STACK'])
  })

  it('explains an empty category and goes back to every project', async () => {
    const user = userEvent.setup()
    renderHome()
    const portfolio = await screen.findByRole('region', { name: 'Portafolio' })
    await user.click(within(portfolio).getByRole('button', { name: 'IA' }))

    expect(
      await within(portfolio).findByText(/No hay proyectos de tipo IA/),
    ).toBeInTheDocument()

    await user.click(within(portfolio).getByRole('button', { name: 'Todos' }))
    expect(within(portfolio).getAllByRole('article')).toHaveLength(2)
    expect(landingApi.searches).toEqual(['AI'])
  })
})
