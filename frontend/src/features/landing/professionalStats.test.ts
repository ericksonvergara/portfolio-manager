import { describe, expect, it } from 'vitest'
import { professionalStats } from './professionalStats'

const ALL = { careerStartYear: 2019, projectCount: 4, technologyCount: 12 }

describe('professionalStats', () => {
  it('calculates the years of experience and counts the projects and the technologies', () => {
    expect(professionalStats(ALL, 2026)).toEqual([
      { id: 'experience', value: '7', label: 'Años de experiencia' },
      { id: 'projects', value: '4', label: 'Proyectos publicados' },
      { id: 'technologies', value: '12', label: 'Tecnologías' },
    ])
  })

  it('uses the singular for one and shows less than a year for a career started this year', () => {
    const one = { careerStartYear: 2025, projectCount: 1, technologyCount: 1 }
    expect(professionalStats(one, 2026).map((s) => s.label)).toEqual([
      'Año de experiencia',
      'Proyecto publicado',
      'Tecnología',
    ])
    expect(
      professionalStats({ ...ALL, careerStartYear: 2026 }, 2026)[0],
    ).toEqual({ id: 'experience', value: '<1', label: 'Año de experiencia' })
  })

  it('leaves out a figure without data', () => {
    expect(
      professionalStats(
        { careerStartYear: null, projectCount: 0, technologyCount: 3 },
        2026,
      ).map((s) => s.id),
    ).toEqual(['technologies'])
    expect(
      professionalStats(
        { careerStartYear: 2030, projectCount: 0, technologyCount: 0 },
        2026,
      ),
    ).toEqual([])
  })
})
