import { useEffect, useId, useRef, useState } from 'react'
import { initials, NAV_ITEMS, SECTION_IDS } from './sections'
import { useActiveSection } from './useActiveSection'

const SECTION_ANCHORS = NAV_ITEMS.map((item) => item.id)

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
    >
      {open ? (
        <path d="M6 6l12 12M18 6L6 18" />
      ) : (
        <path d="M4 7h16M4 12h16M4 17h16" />
      )}
    </svg>
  )
}

function SendIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
    </svg>
  )
}

function ArrowUpIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 19V5M5 12l7-7 7 7" />
    </svg>
  )
}

/**
 * Header of the landing page (HU032): always visible, it highlights the section on screen, offers
 * the "Hablemos" shortcut to the contact form and folds the sections into a menu on small screens.
 */
export function LandingHeader({ brand }: { brand: string }) {
  const active = useActiveSection(SECTION_ANCHORS)
  const [open, setOpen] = useState(false)
  const menuId = useId()
  const toggle = useRef<HTMLButtonElement>(null)

  // Escape closes the menu and gives the focus back to its button.
  useEffect(() => {
    if (!open) {
      return
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        toggle.current?.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <header className="sticky top-0 z-20 px-3 pt-3 sm:px-6">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-30 focus:rounded-md focus:bg-accent-400 focus:px-3 focus:py-2 focus:font-semibold focus:text-accent-950"
      >
        Saltar al contenido
      </a>
      <div className="surface relative mx-auto flex max-w-6xl items-center justify-between gap-4 bg-night-950/80 px-3 py-2 sm:px-4">
        <a
          href={`#${SECTION_IDS.home}`}
          className="focus-ring flex min-w-0 items-center gap-2.5 rounded-lg font-semibold text-ink-50"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-accent-400/50 bg-accent-400/10 text-xs font-bold text-accent-300 shadow-glow"
          >
            {initials(brand)}
          </span>
          <span className="truncate">{brand}</span>
        </a>

        <nav aria-label="Secciones" className="md:flex-1">
          <button
            ref={toggle}
            type="button"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((value) => !value)}
            className="btn btn-secondary h-10 w-10 md:hidden"
          >
            <MenuIcon open={open} />
            <span className="sr-only">
              {open ? 'Cerrar menú' : 'Abrir menú'}
            </span>
          </button>
          <ul
            id={menuId}
            className={`${open ? 'flex' : 'hidden'} surface absolute inset-x-0 top-full mt-2 flex-col gap-1 bg-night-900/95 p-2 md:static md:mt-0 md:flex md:flex-row md:justify-center md:border-0 md:bg-transparent md:bg-none md:p-0 md:shadow-none md:backdrop-blur-none`}
          >
            {NAV_ITEMS.map((item) => {
              const current = active === item.id
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={current ? 'location' : undefined}
                    onClick={() => setOpen(false)}
                    className={`focus-ring block rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition md:px-2 lg:px-3 ${
                      current
                        ? 'bg-accent-400/15 text-accent-200 shadow-glow'
                        : 'text-ink-200 hover:bg-night-700/60 hover:text-accent-200'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>

        <a
          href={`#${SECTION_IDS.contact}`}
          className="btn btn-primary hidden px-4 py-2 text-sm sm:inline-flex"
        >
          Hablemos
          <SendIcon />
        </a>
      </div>
    </header>
  )
}

/** Footer of the landing page (HU032): links to the sections and a shortcut back to the top. */
export function LandingFooter({ owner }: { owner: string }) {
  return (
    <footer className="mt-8 border-t border-line/70">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-8 text-sm text-ink-300 sm:px-6 md:flex-row md:justify-between">
        <div className="text-center md:text-left">
          <p>
            © {new Date().getFullYear()} {owner}
          </p>
          {/* Required by the CC BY 4.0 license of the country database used for the visit statistics. */}
          <p className="mt-1 text-xs text-ink-400">
            <a
              href="https://db-ip.com"
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring rounded hover:text-accent-300"
            >
              IP Geolocation by DB-IP
            </a>
          </p>
        </div>
        <nav aria-label="Pie de página">
          <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className="focus-ring rounded transition hover:text-accent-300"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a
          href={`#${SECTION_IDS.home}`}
          className="focus-ring group flex items-center gap-2 rounded-lg font-medium text-ink-200 transition hover:text-accent-300"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-line-strong transition group-hover:border-accent-400 group-hover:shadow-glow">
            <ArrowUpIcon />
          </span>
          Volver arriba
        </a>
      </div>
    </footer>
  )
}
