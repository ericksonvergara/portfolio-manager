import {
  AboutSection,
  ContactCta,
  ContactSection,
  HeroSection,
  PortfolioSection,
  TechnologiesSection,
} from '../features/landing/LandingSections'
import {
  LandingFooter,
  LandingHeader,
} from '../features/landing/LandingNavigation'
import { useLandingContent } from '../features/landing/useLandingContent'
import { useRegisterVisit } from '../features/landing/useRegisterVisit'

const DEFAULT_BRAND = 'Portafolio'

/** Public landing page (HU001): accessible without logging in. */
export function HomePage() {
  const content = useLandingContent()
  useRegisterVisit(undefined, content.status === 'ready')

  if (content.status === 'loading') {
    return (
      <main className="site-backdrop flex min-h-screen items-center justify-center">
        <p role="status" className="text-sm text-ink-300">
          Cargando portafolio...
        </p>
      </main>
    )
  }

  if (content.status === 'error') {
    return (
      <main className="site-backdrop flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
        <p role="alert" className="text-ink-200">
          No se pudo cargar el portafolio. Revisa tu conexión e inténtalo de
          nuevo.
        </p>
        <button
          type="button"
          onClick={content.retry}
          className="btn btn-primary px-4 py-2"
        >
          Reintentar
        </button>
      </main>
    )
  }

  const { profile, technologies, projects } = content
  const owner = profile?.fullName ?? DEFAULT_BRAND

  return (
    <div className="site-backdrop min-h-screen">
      <LandingHeader brand={owner} />
      <main id="contenido">
        <HeroSection
          profile={profile}
          projectCount={projects.length}
          technologyCount={technologies.length}
        />
        {profile && <AboutSection profile={profile} />}
        <TechnologiesSection technologies={technologies} />
        <PortfolioSection projects={projects} />
        {profile && <ContactSection profile={profile} />}
        {profile && <ContactCta />}
      </main>
      <LandingFooter owner={owner} />
    </div>
  )
}
