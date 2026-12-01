import { useCallback, useId, useState } from 'react'
import {
  AUDIT_ACTION_LABELS,
  listAuditEntries,
  type AuditAction,
} from '../../features/admin/audit/adminAuditApi'
import {
  ErrorState,
  LoadingState,
} from '../../features/admin/projects/AdminStates'
import { useAdminData } from '../../features/admin/projects/useAdminData'

const DATE_TIME = new Intl.DateTimeFormat('es', {
  dateStyle: 'medium',
  timeStyle: 'medium',
})

const BUTTON =
  'rounded-lg border border-slate-700 px-3 py-1.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 disabled:cursor-not-allowed disabled:opacity-50'

/** The audit trail of the panel (HU024): read only, the newest operation first. */
export function AuditPage() {
  const [page, setPage] = useState(0)
  const [action, setAction] = useState<AuditAction | null>(null)
  const filterId = useId()
  const load = useCallback(() => listAuditEntries(page, action), [page, action])
  const content = useAdminData(load)

  return (
    <section aria-labelledby="audit-title" className="max-w-5xl">
      <h1 id="audit-title" className="mb-2 text-2xl font-bold">
        Auditoría
      </h1>
      <p className="mb-6 text-sm text-slate-400">
        Inicios de sesión (también los fallidos), cambios en los proyectos y
        cambios de contraseña, con su fecha, usuario e IP. No se puede editar ni
        borrar.
      </p>

      <div className="mb-4 max-w-xs">
        <label
          htmlFor={filterId}
          className="mb-1 block text-sm font-medium text-slate-300"
        >
          Operación
        </label>
        <select
          id={filterId}
          value={action ?? ''}
          onChange={(event) => {
            setAction((event.target.value || null) as AuditAction | null)
            setPage(0)
          }}
          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/40"
        >
          <option value="">Todas</option>
          {(Object.keys(AUDIT_ACTION_LABELS) as AuditAction[]).map((value) => (
            <option key={value} value={value}>
              {AUDIT_ACTION_LABELS[value]}
            </option>
          ))}
        </select>
      </div>

      {content.status === 'loading' && (
        <LoadingState label="Cargando auditoría…" />
      )}
      {content.status === 'error' && (
        <ErrorState
          message="No se pudo cargar la auditoría."
          retry={content.retry}
        />
      )}
      {content.status === 'ready' && content.data.items.length === 0 && (
        <p className="rounded-lg border border-dashed border-slate-700 px-4 py-6 text-center text-sm text-slate-400">
          No hay operaciones registradas
          {action ? ' de este tipo' : ''}.
        </p>
      )}
      {content.status === 'ready' && content.data.items.length > 0 && (
        <>
          <div className="overflow-x-auto rounded-lg border border-slate-800">
            <table className="w-full min-w-[760px] text-left text-sm">
              <caption className="sr-only">Operaciones registradas</caption>
              <thead className="bg-slate-900 text-slate-400">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Fecha
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Operación
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Usuario
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Elemento
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    IP
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {content.data.items.map((entry) => (
                  <tr key={entry.id}>
                    <td className="px-4 py-3 whitespace-nowrap text-slate-300">
                      <time dateTime={entry.occurredAt}>
                        {DATE_TIME.format(new Date(entry.occurredAt))}
                      </time>
                    </td>
                    <td
                      className={`px-4 py-3 ${entry.action === 'LOGIN_FAILED' ? 'text-amber-300' : 'text-slate-200'}`}
                    >
                      {AUDIT_ACTION_LABELS[entry.action]}
                    </td>
                    <td className="px-4 py-3 break-all text-slate-300">
                      {entry.actorEmail ?? '—'}
                      {entry.action === 'LOGIN_FAILED' &&
                        entry.userId === null && (
                          <span className="ml-1 text-xs text-slate-500">
                            (no existe)
                          </span>
                        )}
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {entry.targetName ?? '—'}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-400">
                      {entry.ip}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <nav
            aria-label="Páginas de la auditoría"
            className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-400"
          >
            <p>
              Página {content.data.page + 1} de {content.data.totalPages} ·{' '}
              {content.data.totalItems.toLocaleString('es')} operaciones
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page === 0}
                onClick={() => setPage((current) => current - 1)}
                className={BUTTON}
              >
                Más recientes
              </button>
              <button
                type="button"
                disabled={page + 1 >= content.data.totalPages}
                onClick={() => setPage((current) => current + 1)}
                className={BUTTON}
              >
                Más antiguas
              </button>
            </div>
          </nav>
        </>
      )}
    </section>
  )
}
