import { AxiosError, type AxiosResponse } from 'axios'
import { describe, expect, it } from 'vitest'
import { checkCvFile, cvErrorMessage } from './cvRules'

function file(name: string, type: string, size: number) {
  const created = new File(['x'], name, { type })
  Object.defineProperty(created, 'size', { value: size })
  return created
}

function httpError(status: number) {
  return new AxiosError(
    'Request failed',
    'ERR_BAD_REQUEST',
    undefined,
    undefined,
    {
      status,
    } as AxiosResponse,
  )
}

describe('cvRules (HU035)', () => {
  it('accepts a PDF up to 5 MB', () => {
    expect(checkCvFile(file('CV.PDF', 'application/pdf', 1024))).toBeNull()
  })

  it('rejects other formats, a too large file and an empty one', () => {
    expect(checkCvFile(file('cv.pdf', 'image/png', 10))).toMatch(/PDF/)
    expect(checkCvFile(file('cv.png', 'application/pdf', 10))).toMatch(/PDF/)
    expect(
      checkCvFile(file('cv.pdf', 'application/pdf', 5 * 1024 * 1024 + 1)),
    ).toBe('El PDF supera el tamaño máximo de 5 MB.')
    expect(checkCvFile(file('cv.pdf', 'application/pdf', 0))).toBe(
      'El archivo está vacío.',
    )
  })

  it('explains each rejection of the server', () => {
    expect(cvErrorMessage(httpError(404))).toBe(
      'Guarda el perfil antes de subir el CV.',
    )
    expect(cvErrorMessage(httpError(413))).toMatch(/tamaño máximo/)
    expect(cvErrorMessage(httpError(400))).toBe(
      'El archivo no es un documento PDF válido.',
    )
    expect(cvErrorMessage(new Error('network'))).toBe(
      'No se pudo guardar el CV. Inténtalo de nuevo.',
    )
  })
})
