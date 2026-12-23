import type {
  ProjectCategory,
  ProjectStatus,
  SocialPlatform,
  TechnologyCategory,
  TechnologyLevel,
} from './landingApi'

export const STATUS_LABELS: Record<ProjectStatus, string> = {
  IN_PROGRESS: 'En desarrollo',
  COMPLETED: 'Finalizado',
}

export const SOCIAL_LABELS: Record<SocialPlatform, string> = {
  GITHUB: 'GitHub',
  LINKEDIN: 'LinkedIn',
  X: 'X',
  INSTAGRAM: 'Instagram',
  YOUTUBE: 'YouTube',
  WEBSITE: 'Sitio web',
}

/** Category order on the page, with the heading shown for each one. */
export const CATEGORY_LABELS: Record<TechnologyCategory, string> = {
  BACKEND: 'Backend',
  FRONTEND: 'Frontend',
  DATABASE: 'Bases de datos',
  DEVOPS: 'DevOps',
  MOBILE: 'Móvil',
  AI: 'Inteligencia artificial',
  TOOLS: 'Herramientas',
}

/** The levels from lowest to highest, with how many of the three marks each one fills (HU036). */
export const LEVEL_LABELS: Record<TechnologyLevel, string> = {
  BASIC: 'Básico',
  INTERMEDIATE: 'Intermedio',
  ADVANCED: 'Avanzado',
}

export const LEVEL_MARKS: Record<TechnologyLevel, number> = {
  BASIC: 1,
  INTERMEDIATE: 2,
  ADVANCED: 3,
}

/** The project filters in the order they are shown (HU005). */
export const PROJECT_CATEGORY_LABELS: Record<ProjectCategory, string> = {
  BACKEND: 'Backend',
  FRONTEND: 'Frontend',
  FULL_STACK: 'Full Stack',
  MOBILE: 'Móvil',
  DEVOPS: 'DevOps',
  AI: 'IA',
}
