import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type {
  AuditAction,
  AuditEntry,
  AuditPage as Page,
} from '../../features/admin/audit/adminAuditApi'
import { AuditPage } from './AuditPage'

/* Plain functions instead of vi.fn(), for the same reason as in LoginPage.test.tsx. */
const api = vi.hoisted(() => ({
  calls: [] as string[],
  answer: (): Promise<Page> => Promise.reject(new Error('not set')),
}))

vi.mock('../../features/admin/audit/adminAuditApi', async (original) => ({
  ...(await original<
    typeof import('../../features/admin/audit/adminAuditApi')
  >()),
  listAuditEntries: (page: number, action: AuditAction | null) => {
    api.calls.push(`${page}|${action ?? ''}`)
    return api.answer()
  },
}))

const ENTRIES: AuditEntry[] = [
  {
    id: 2,
    occurredAt: '2026-11-30T17:05:00Z',
    userId: 1,
    actorEmail: 'admin@example.com',
    action: 'PROJECT_DELETED',
    targetType: 'PROJECT',
    targetId: 7,
    targetName: 'Sistema ERP',
    ip: '190.25.14.77',
  },
  {
    id: 1,
    occurredAt: '2026-11-30T17:00:00Z',
    userId: null,
    actorEmail: 'intruso@example.com',
    action: 'LOGIN_FAILED',
    targetType: null,
    targetId: null,
    targetName: null,
    ip: '203.0.113.9',
  },
]

function pageOf(
  items: AuditEntry[],
  page = 0,
  totalItems = items.length,
): Page {
  return {
    items,
    page,
    size: 20,
    totalItems,
    totalPages: Math.max(1, Math.ceil(totalItems / 20)),
  }
}

beforeEach(() => {
  api.calls = []
  api.answer = () => Promise.resolve(pageOf(ENTRIES))
})

describe('AuditPage (HU024)', () => {
  it('lists the operations with their date, user, element and IP', async () => {
    render(<AuditPage />)

    const rows = (await screen.findAllByRole('row')).slice(1)
    expect(rows).toHaveLength(2)
    expect(within(rows[0]).getByText('Proyecto eliminado')).toBeInTheDocument()
    expect(within(rows[0]).getByText('Sistema ERP')).toBeInTheDocument()
    expect(within(rows[0]).getByText('190.25.14.77')).toBeInTheDocument()
    expect(
      within(rows[1]).getByText('Inicio de sesión fallido'),
    ).toBeInTheDocument()
    expect(within(rows[1]).getByText('(no existe)')).toBeInTheDocument()
    expect(screen.getByText(/Página 1 de 1/)).toBeInTheDocument()
    expect(api.calls).toEqual(['0|'])
  })

  it('filters by operation from the first page', async () => {
    const user = userEvent.setup()
    render(<AuditPage />)
    await screen.findAllByRole('row')

    api.answer = () => Promise.resolve(pageOf([ENTRIES[1]]))
    await user.selectOptions(
      screen.getByLabelText('Operación'),
      'Inicio de sesión fallido',
    )

    expect(await screen.findAllByRole('row')).toHaveLength(2)
    expect(api.calls).toEqual(['0|', '0|LOGIN_FAILED'])
  })

  it('moves through the pages', async () => {
    api.answer = () => Promise.resolve(pageOf(ENTRIES, 0, 45))
    const user = userEvent.setup()
    render(<AuditPage />)

    expect(await screen.findByText(/Página 1 de 3/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Más recientes' })).toBeDisabled()

    api.answer = () => Promise.resolve(pageOf(ENTRIES, 1, 45))
    await user.click(screen.getByRole('button', { name: 'Más antiguas' }))

    expect(await screen.findByText(/Página 2 de 3/)).toBeInTheDocument()
    expect(api.calls).toEqual(['0|', '1|'])
  })

  it('explains an empty trail', async () => {
    api.answer = () => Promise.resolve(pageOf([]))
    render(<AuditPage />)

    expect(
      await screen.findByText('No hay operaciones registradas.'),
    ).toBeInTheDocument()
  })
})
