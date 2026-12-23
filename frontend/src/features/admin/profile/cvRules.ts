import { isAxiosError } from 'axios'

/** Same limit as the backend (UPLOAD_MAX_SIZE). */
export const MAX_CV_MB = 5
const MAX_CV_BYTES = MAX_CV_MB * 1024 * 1024

export const CV_ACCEPT = 'application/pdf,.pdf'

/**
 * Checks the file before uploading it (HU035). The backend checks it again, including its real
 * content: a file renamed to .pdf is rejected there.
 */
export function checkCvFile(file: File): string | null {
  if (file.type !== 'application/pdf' || !/\.pdf$/i.test(file.name)) {
    return 'Formato no permitido. Usa un documento PDF.'
  }
  if (file.size > MAX_CV_BYTES) {
    return `El PDF supera el tamaño máximo de ${MAX_CV_MB} MB.`
  }
  if (file.size === 0) {
    return 'El archivo está vacío.'
  }
  return null
}

export function cvErrorMessage(error: unknown): string {
  const status = isAxiosError(error) ? error.response?.status : undefined
  if (status === 404) {
    return 'Guarda el perfil antes de subir el CV.'
  }
  if (status === 413) {
    return `El PDF supera el tamaño máximo de ${MAX_CV_MB} MB.`
  }
  if (status === 400) {
    return 'El archivo no es un documento PDF válido.'
  }
  return 'No se pudo guardar el CV. Inténtalo de nuevo.'
}
