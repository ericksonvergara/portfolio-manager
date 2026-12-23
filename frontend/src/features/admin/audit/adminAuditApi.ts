import { api } from '../../../services/api'

/** The critical operations recorded by the backend (HU024). */
export type AuditAction =
  | 'LOGIN_SUCCEEDED'
  | 'LOGIN_FAILED'
  | 'PROJECT_CREATED'
  | 'PROJECT_UPDATED'
  | 'PROJECT_DELETED'
  | 'PASSWORD_CHANGED'
  | 'CV_UPLOADED'
  | 'CV_REMOVED'

/** In the order the filter offers them. */
export const AUDIT_ACTION_LABELS: Record<AuditAction, string> = {
  LOGIN_SUCCEEDED: 'Inicio de sesión',
  LOGIN_FAILED: 'Inicio de sesión fallido',
  PROJECT_CREATED: 'Proyecto creado',
  PROJECT_UPDATED: 'Proyecto editado',
  PROJECT_DELETED: 'Proyecto eliminado',
  PASSWORD_CHANGED: 'Contraseña cambiada',
  CV_UPLOADED: 'CV publicado',
  CV_REMOVED: 'CV eliminado',
}

export interface AuditEntry {
  id: number
  occurredAt: string
  /** Null when the email is not of any user (a failed login with an unknown address). */
  userId: number | null
  /** Who did it, or the address tried in a failed login. */
  actorEmail: string | null
  action: AuditAction
  targetType: string | null
  targetId: number | null
  /** The name the element had at that moment. */
  targetName: string | null
  ip: string
}

export interface AuditPage {
  items: AuditEntry[]
  page: number
  size: number
  totalItems: number
  totalPages: number
}

export const AUDIT_PAGE_SIZE = 20

/** A page of the trail, the newest first, optionally of a single action. */
export async function listAuditEntries(
  page: number,
  action: AuditAction | null,
): Promise<AuditPage> {
  const { data } = await api.get<AuditPage>('/api/admin/audit', {
    params: { page, size: AUDIT_PAGE_SIZE, ...(action ? { action } : {}) },
  })
  return data
}
