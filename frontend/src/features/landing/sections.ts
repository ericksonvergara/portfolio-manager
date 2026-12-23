/** Anchors of the landing page sections, shared by the sections and the navigation. */
export const SECTION_IDS = {
  home: 'inicio',
  about: 'sobre-mi',
  technologies: 'tecnologias',
  portfolio: 'portafolio',
  contact: 'contacto',
} as const

export const NAV_ITEMS = [
  { id: SECTION_IDS.about, label: 'Sobre mí' },
  { id: SECTION_IDS.technologies, label: 'Tecnologías' },
  { id: SECTION_IDS.portfolio, label: 'Portafolio' },
  { id: SECTION_IDS.contact, label: 'Contacto' },
] as const

/** "Erickson Vergara" → "EV": the placeholder of the photo and the mark of the brand. */
export function initials(fullName: string): string {
  return fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('')
}
