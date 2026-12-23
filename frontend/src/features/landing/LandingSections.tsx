import { useId, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ContactForm } from './ContactForm'
import {
  CATEGORY_LABELS,
  LEVEL_LABELS,
  LEVEL_MARKS,
  PROJECT_CATEGORY_LABELS,
  SOCIAL_LABELS,
} from './labels'
import type {
  Profile,
  ProjectCard,
  ProjectCategory,
  SocialLink,
  Technology,
  TechnologyCategory,
  TechnologyLevel,
} from './landingApi'
import { SocialIcon } from './SocialIcon'
import { type ProfessionalStat, professionalStats } from './professionalStats'
import { type LogoLookup, useTechnologyLogos } from './useTechnologyLogos'
import { initials, SECTION_IDS } from './sections'
import { MAX_SEARCH_LENGTH, useProjectSearch } from './useProjectSearch'

function Section({
  id,
  eyebrow,
  title,
  children,
}: {
  id: string
  eyebrow: string
  title: string
  children: ReactNode
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-20 py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="eyebrow">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-accent-400 shadow-glow"
          />
          {eyebrow}
        </p>
        <h2
          id={`${id}-title`}
          className="mt-3 mb-8 text-2xl font-bold tracking-tight text-ink-50 sm:text-3xl"
        >
          {title}
        </h2>
        {children}
      </div>
    </section>
  )
}

function SocialLinks({ links }: { links: SocialLink[] }) {
  if (links.length === 0) {
    return null
  }
  return (
    <ul className="flex flex-wrap gap-3" aria-label="Redes sociales">
      {links.map((link) => (
        <li key={link.platform}>
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={SOCIAL_LABELS[link.platform]}
            title={SOCIAL_LABELS[link.platform]}
            className="focus-ring surface flex h-10 w-10 items-center justify-center rounded-xl text-ink-200 transition hover:border-accent-400 hover:text-accent-300 hover:shadow-glow"
          >
            <SocialIcon platform={link.platform} />
          </a>
        </li>
      ))}
    </ul>
  )
}

interface HeroSectionProps {
  profile: Profile | null
  /** The published projects and the technologies of the catalog, counted for the figures (HU034). */
  projectCount?: number
  technologyCount?: number
}

export function HeroSection({
  profile,
  projectCount = 0,
  technologyCount = 0,
}: HeroSectionProps) {
  if (!profile) {
    return (
      <section
        id={SECTION_IDS.home}
        className="mx-auto max-w-6xl px-4 py-24 sm:px-6"
      >
        <h1 className="text-4xl font-bold tracking-tight text-ink-50 sm:text-5xl">
          Portafolio en construcción
        </h1>
        <p className="mt-4 max-w-xl text-lg text-ink-300">
          Muy pronto encontrarás aquí la presentación y los proyectos.
        </p>
      </section>
    )
  }

  return (
    <section
      id={SECTION_IDS.home}
      aria-labelledby={`${SECTION_IDS.home}-title`}
      className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pt-14 pb-24 sm:px-6 sm:pt-20 md:min-h-[calc(100svh-5rem)] md:grid-cols-[1.15fr_1fr] md:pb-28"
    >
      <div className="min-w-0">
        {profile.available && (
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            <span aria-hidden="true" className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 motion-safe:animate-ping" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            Disponible para nuevos proyectos
          </p>
        )}
        <h1
          id={`${SECTION_IDS.home}-title`}
          className="text-4xl font-bold tracking-tight text-balance text-ink-50 sm:text-6xl"
        >
          <span className="block text-2xl font-semibold text-ink-200 sm:text-3xl">
            Hola, soy
          </span>{' '}
          <span className="mt-2 inline text-accent-400 [text-shadow:0_0_28px_rgb(34_211_238/0.35)]">
            {profile.fullName}
          </span>
          <span aria-hidden="true" className="hero-cursor" />
        </h1>
        <p className="mt-5 text-xl font-semibold text-ink-50 sm:text-2xl">
          {profile.headline}
        </p>
        {profile.summary && (
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink-300">
            {profile.summary}
          </p>
        )}
        {profile.location && (
          <p className="mt-4 flex items-center gap-2 text-sm text-ink-300">
            <PinIcon />
            {profile.location}
          </p>
        )}
        <div className="mt-8 flex flex-wrap gap-4">
          <a
            href={`#${SECTION_IDS.portfolio}`}
            className="btn btn-primary px-5 py-3"
          >
            Ver mis proyectos
            <ArrowIcon />
          </a>
          {profile.cvUrl && (
            <a
              href={profile.cvUrl}
              download={`CV ${profile.fullName}.pdf`}
              className="btn btn-secondary px-5 py-3"
            >
              Descargar CV
              <DownloadIcon />
            </a>
          )}
        </div>
        <div className="mt-8">
          <SocialLinks links={profile.socialLinks} />
        </div>
        <ProfessionalStats
          stats={professionalStats({
            careerStartYear: profile.careerStartYear,
            projectCount,
            technologyCount,
          })}
        />
      </div>

      <HeroPortrait profile={profile} />

      <a
        href={`#${SECTION_IDS.about}`}
        aria-label="Desliza para ir a Sobre mí"
        className="focus-ring absolute bottom-4 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 rounded-lg px-2 py-1 text-xs font-medium tracking-widest text-ink-300 uppercase transition hover:text-accent-300 md:flex"
      >
        Desliza
        <span aria-hidden="true" className="scroll-cue" />
      </a>
    </section>
  )
}

/** The figures of the presentation (HU034); nothing is rendered when none has data. */
function ProfessionalStats({ stats }: { stats: ProfessionalStat[] }) {
  if (stats.length === 0) return null
  return (
    <div role="group" aria-label="Indicadores profesionales">
      <dl className="mt-10 grid max-w-lg grid-cols-3 gap-3">
        {stats.map((stat) => (
          <div
            key={stat.id}
            className="surface flex flex-col-reverse gap-1 px-4 py-3"
          >
            <dt className="text-xs leading-snug text-ink-300">{stat.label}</dt>
            <dd className="text-2xl font-bold text-accent-300 tabular-nums sm:text-3xl">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

/** The photo (or the initials) with a halo of light over decorative rings. */
function HeroPortrait({ profile }: { profile: Profile }) {
  return (
    <div className="relative mx-auto flex aspect-square w-full max-w-72 items-center justify-center sm:max-w-96">
      <div aria-hidden="true" className="hero-halo absolute inset-0" />
      <div
        aria-hidden="true"
        className="absolute inset-2 rounded-full border border-line-strong/70"
      />
      <div
        aria-hidden="true"
        className="hero-orbit absolute inset-8 rounded-full border border-dashed border-accent-400/35"
      >
        <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-accent-400 shadow-glow-strong" />
      </div>
      {profile.photoUrl ? (
        <img
          src={profile.photoUrl}
          alt={`Fotografía de ${profile.fullName}`}
          width={256}
          height={256}
          className="relative h-48 w-48 rounded-full object-cover shadow-glow-strong ring-2 ring-accent-400/70 sm:h-64 sm:w-64"
        />
      ) : (
        <div
          aria-hidden="true"
          className="relative flex h-48 w-48 items-center justify-center rounded-full bg-night-800 text-6xl font-bold text-accent-300 shadow-glow-strong ring-2 ring-accent-400/70 sm:h-64 sm:w-64"
        >
          {initials(profile.fullName)}
        </div>
      )}
    </div>
  )
}

const ICON_PROPS = {
  'aria-hidden': true,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

function ArrowIcon() {
  return (
    <svg {...ICON_PROPS} className="h-4 w-4">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

function DownloadIcon() {
  return (
    <svg {...ICON_PROPS} className="h-4 w-4">
      <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
    </svg>
  )
}

function PinIcon() {
  return (
    <svg {...ICON_PROPS} className="h-4 w-4 text-accent-400">
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  )
}

export function AboutSection({ profile }: { profile: Profile }) {
  return (
    <Section id={SECTION_IDS.about} eyebrow="Quién soy" title="Sobre mí">
      <p className="surface max-w-3xl p-6 text-lg leading-relaxed whitespace-pre-line text-ink-200 sm:p-8">
        {profile.about}
      </p>
    </Section>
  )
}

export function TechnologiesSection({
  technologies,
}: {
  technologies: Technology[]
}) {
  const groups = (Object.keys(CATEGORY_LABELS) as TechnologyCategory[])
    .map((category) => ({
      category,
      items: technologies.filter((tech) => tech.category === category),
    }))
    .filter((group) => group.items.length > 0)
  const logos = useTechnologyLogos()

  return (
    <Section
      id={SECTION_IDS.technologies}
      eyebrow="Mi stack"
      title="Tecnologías"
    >
      {groups.length === 0 ? (
        <p className="text-ink-300">
          Pronto verás aquí las tecnologías con las que trabajo.
        </p>
      ) : (
        <div className="space-y-10">
          {groups.map((group) => (
            <div key={group.category}>
              <h3 className="mb-4 flex items-center gap-3 text-xs font-semibold tracking-widest text-accent-300 uppercase">
                {CATEGORY_LABELS[group.category]}
                <span aria-hidden="true" className="h-px flex-1 bg-line" />
              </h3>
              <ul className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {group.items.map((tech) => (
                  <TechnologyCard
                    key={tech.id}
                    technology={tech}
                    logos={logos}
                  />
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </Section>
  )
}

/**
 * A technology with its logo (or its initial) and its level (HU036). The tile stays empty while the
 * logos load, so a card never flashes its initial before its logo.
 */
function TechnologyCard({
  technology,
  logos,
}: {
  technology: Technology
  logos: LogoLookup | null
}) {
  const logo = logos ? logos(technology.name) : null
  return (
    <li className="surface surface-interactive flex items-center gap-4 p-4">
      <span
        aria-hidden="true"
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-line-strong bg-night-800 text-accent-300"
      >
        {logo && (
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor">
            <path d={logo} />
          </svg>
        )}
        {logos && !logo && (
          <span className="text-lg font-bold">
            {technology.name.trim().charAt(0).toUpperCase()}
          </span>
        )}
      </span>
      <div className="min-w-0">
        <p className="truncate font-semibold text-ink-50">{technology.name}</p>
        {technology.level && <LevelMeter level={technology.level} />}
      </div>
    </li>
  )
}

/** Three marks filled up to the level, followed by its name. */
function LevelMeter({ level }: { level: TechnologyLevel }) {
  return (
    <p className="mt-1 flex items-center gap-2 text-xs text-ink-300">
      <span aria-hidden="true" className="flex gap-1">
        {[1, 2, 3].map((mark) => (
          <span
            key={mark}
            className={`h-1.5 w-4 rounded-full ${
              mark <= LEVEL_MARKS[level]
                ? 'bg-accent-400 shadow-glow'
                : 'bg-line-strong'
            }`}
          />
        ))}
      </span>
      {LEVEL_LABELS[level]}
    </p>
  )
}

export function PortfolioSection({ projects }: { projects: ProjectCard[] }) {
  return (
    <Section
      id={SECTION_IDS.portfolio}
      eyebrow="Trabajo destacado"
      title="Portafolio"
    >
      {projects.length === 0 ? (
        <p className="text-ink-300">
          Los proyectos publicados aparecerán aquí.
        </p>
      ) : (
        <SearchableProjects all={projects} />
      )}
    </Section>
  )
}

const FILTER_BUTTON =
  'focus-ring rounded-full border px-3 py-1 text-sm font-semibold transition'

/** The project grid with its search box (HU004) and its category filters (HU005), which combine. */
function SearchableProjects({ all }: { all: ProjectCard[] }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<ProjectCategory | null>(null)
  const search = useProjectSearch(all, query, category)
  const inputId = useId()
  const text = query.trim()
  const filtered = text !== '' || category !== null

  // "para «react» de tipo Full Stack": what narrows the list, for the summary and the empty state.
  const criteria = [
    text && `para «${text}»`,
    category && `de tipo ${PROJECT_CATEGORY_LABELS[category]}`,
  ]
    .filter(Boolean)
    .join(' ')
  const count = search.projects.length
  const summary =
    search.status === 'searching'
      ? 'Buscando…'
      : filtered && search.status === 'idle'
        ? `${count === 1 ? '1 proyecto encontrado' : `${count} proyectos encontrados`} ${criteria}.`
        : ''

  const clear = () => {
    setQuery('')
    setCategory(null)
  }

  const filterButton = (value: ProjectCategory | null, label: string) => {
    const pressed = category === value
    return (
      <button
        key={value ?? 'all'}
        type="button"
        aria-pressed={pressed}
        onClick={() => setCategory(value)}
        className={`${FILTER_BUTTON} ${
          pressed
            ? 'border-accent-400 bg-accent-400/15 text-accent-200 shadow-glow'
            : 'border-line-strong bg-night-800/60 text-ink-200 hover:border-accent-400 hover:text-accent-200'
        }`}
      >
        {label}
      </button>
    )
  }

  return (
    <>
      <div className="mb-8 space-y-4">
        <div role="search" className="max-w-md">
          <label
            htmlFor={inputId}
            className="mb-1 block text-sm font-medium text-ink-200"
          >
            Buscar proyectos
          </label>
          <div className="flex gap-2">
            <input
              id={inputId}
              type="search"
              value={query}
              maxLength={MAX_SEARCH_LENGTH}
              placeholder="Nombre o tecnología, por ejemplo React"
              onChange={(event) => setQuery(event.target.value)}
              className="field"
            />
            {filtered && (
              <button
                type="button"
                onClick={clear}
                className="btn btn-secondary shrink-0 px-3 py-2 text-sm"
              >
                Limpiar
              </button>
            )}
          </div>
        </div>
        <div
          role="group"
          aria-label="Filtrar por tipo de proyecto"
          className="flex flex-wrap gap-2"
        >
          {filterButton(null, 'Todos')}
          {(Object.keys(PROJECT_CATEGORY_LABELS) as ProjectCategory[]).map(
            (value) => filterButton(value, PROJECT_CATEGORY_LABELS[value]),
          )}
        </div>
        <p role="status" className="min-h-5 text-sm text-ink-300">
          {summary}
        </p>
      </div>

      {search.status === 'error' ? (
        <p role="alert" className="text-ink-200">
          No se pudo completar la búsqueda. Inténtalo de nuevo.
        </p>
      ) : search.projects.length === 0 ? (
        <p className="text-ink-300">
          No hay proyectos {criteria}. Prueba con otro filtro o búsqueda.
        </p>
      ) : (
        <ul
          aria-busy={search.status === 'searching'}
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {search.projects.map((project) => (
            <ProjectCardItem key={project.slug} project={project} />
          ))}
        </ul>
      )}
    </>
  )
}

/**
 * A published project (HU002, redesigned in HU037): cover, short description, technologies as tags,
 * a link to its detail page and icon links to the published site and to the repository.
 */
function ProjectCardItem({ project }: { project: ProjectCard }) {
  return (
    <li className="flex">
      <article className="group surface surface-interactive flex flex-1 flex-col overflow-hidden">
        <div className="relative overflow-hidden border-b border-line">
          <img
            src={project.coverImageUrl}
            alt={`Imagen del proyecto ${project.name}`}
            width={640}
            height={360}
            loading="lazy"
            className="aspect-video w-full object-cover transition duration-500 motion-safe:group-hover:scale-105"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-linear-to-t from-night-950/80 via-night-950/10 to-transparent"
          />
          {project.featured && (
            <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-accent-400 px-2.5 py-1 text-xs font-semibold text-accent-950 shadow-glow">
              <StarIcon />
              Destacado
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-4 p-5">
          <div>
            <h3 className="text-lg font-semibold text-ink-50">
              {project.name}
            </h3>
            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-300">
              {project.shortDescription}
            </p>
          </div>
          {project.technologies.length > 0 && (
            <ul
              className="flex flex-wrap gap-2"
              aria-label={`Tecnologías de ${project.name}`}
            >
              {project.technologies.map((technology) => (
                <li key={technology} className="chip px-2.5 py-0.5 text-xs">
                  {technology}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4">
            <Link
              to={`/proyectos/${project.slug}`}
              aria-label={`Ver proyecto ${project.name}`}
              className="focus-ring inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold text-accent-300 transition hover:text-accent-200"
            >
              Ver detalles
              <ArrowIcon />
            </Link>
            <div className="flex gap-2">
              {project.projectUrl && (
                <a
                  href={project.projectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Abrir ${project.name} publicado (pestaña nueva)`}
                  title="Ver el proyecto publicado"
                  className={ICON_LINK}
                >
                  <ExternalLinkIcon />
                </a>
              )}
              {project.repositoryUrl && (
                <a
                  href={project.repositoryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Repositorio de ${project.name}`}
                  title="Ver el código fuente"
                  className={ICON_LINK}
                >
                  <CodeIcon />
                </a>
              )}
            </div>
          </div>
        </div>
      </article>
    </li>
  )
}

const ICON_LINK =
  'focus-ring flex h-9 w-9 items-center justify-center rounded-lg border border-line-strong bg-night-800/60 text-ink-200 transition hover:border-accent-400 hover:text-accent-300 hover:shadow-glow'

function ExternalLinkIcon() {
  return (
    <svg {...ICON_PROPS} className="h-4 w-4">
      <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </svg>
  )
}

function CodeIcon() {
  return (
    <svg {...ICON_PROPS} className="h-4 w-4">
      <path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" />
    </svg>
  )
}

function StarIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-3 w-3"
      fill="currentColor"
    >
      <path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9L12 2.5Z" />
    </svg>
  )
}

export function ContactSection({ profile }: { profile: Profile }) {
  return (
    <Section id={SECTION_IDS.contact} eyebrow="Hablemos" title="Contacto">
      <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
        <div className="surface p-6 sm:p-8">
          <p className="mb-6 text-ink-200">
            ¿Tienes un proyecto en mente? Déjame un mensaje y te responderé.
          </p>
          <ContactForm />
        </div>
        <div className="surface min-w-0 space-y-6 self-start p-6 sm:p-8">
          <div>
            <p className="text-sm text-ink-300">O escríbeme a</p>
            <a
              href={`mailto:${profile.email}`}
              className="focus-ring mt-1 inline-block rounded text-lg font-semibold break-all text-accent-400 hover:text-accent-300"
            >
              {profile.email}
            </a>
          </div>
          <SocialLinks links={profile.socialLinks} />
        </div>
      </div>
    </Section>
  )
}

/**
 * The invitation to get in touch shown before the footer (HU038). The button takes the visitor to
 * the contact form and focuses its first field, so a keyboard user can start typing right away.
 */
export function ContactCta() {
  // The browser handles the jump to the anchor first (it moves the focus itself), so the field is
  // focused right after, without interrupting the scroll.
  const goToForm = () => {
    setTimeout(() => {
      document.getElementById('contact-name')?.focus({ preventScroll: true })
    }, 0)
  }

  return (
    <section
      aria-labelledby="cta-title"
      className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20"
    >
      <div className="surface relative overflow-hidden px-6 py-12 text-center sm:px-12 sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgb(34_211_238/0.18),transparent_65%)]"
        />
        <div className="relative">
          <h2
            id="cta-title"
            className="text-3xl font-bold tracking-tight text-balance text-ink-50 sm:text-4xl"
          >
            Construyamos algo increíble juntos
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-ink-300">
            ¿Tienes un proyecto o una colaboración en mente? Cuéntame tu idea y
            veamos cómo hacerla realidad.
          </p>
          <a
            href={`#${SECTION_IDS.contact}`}
            onClick={goToForm}
            className="btn btn-primary mt-8 px-6 py-3"
          >
            Ponte en contacto
            <ArrowIcon />
          </a>
        </div>
      </div>
    </section>
  )
}
