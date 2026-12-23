/** A figure of the presentation (HU034): "6 Años de experiencia". */
export interface ProfessionalStat {
  id: 'experience' | 'projects' | 'technologies'
  value: string
  label: string
}

interface StatsSource {
  careerStartYear: number | null
  projectCount: number
  technologyCount: number
}

/**
 * The figures the presentation shows, in order. The years of experience are calculated from the year
 * the career started; the projects and the technologies are counted. A figure without data is left out.
 */
export function professionalStats(
  { careerStartYear, projectCount, technologyCount }: StatsSource,
  currentYear = new Date().getFullYear(),
): ProfessionalStat[] {
  const stats: ProfessionalStat[] = []
  if (careerStartYear !== null && careerStartYear <= currentYear) {
    const years = currentYear - careerStartYear
    stats.push(
      years < 1
        ? { id: 'experience', value: '<1', label: 'Año de experiencia' }
        : {
            id: 'experience',
            value: String(years),
            label: years === 1 ? 'Año de experiencia' : 'Años de experiencia',
          },
    )
  }
  if (projectCount > 0) {
    stats.push({
      id: 'projects',
      value: String(projectCount),
      label: projectCount === 1 ? 'Proyecto publicado' : 'Proyectos publicados',
    })
  }
  if (technologyCount > 0) {
    stats.push({
      id: 'technologies',
      value: String(technologyCount),
      label: technologyCount === 1 ? 'Tecnología' : 'Tecnologías',
    })
  }
  return stats
}
