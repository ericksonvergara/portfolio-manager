import { useRef, useState } from 'react'
import type { Profile } from '../../landing/landingApi'
import { ConfirmDialog } from '../ConfirmDialog'
import { removeProfileCv, uploadProfileCv } from './adminProfileApi'
import { CV_ACCEPT, checkCvFile, cvErrorMessage, MAX_CV_MB } from './cvRules'

const BUTTON =
  'rounded-lg px-3 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-sky-400 disabled:cursor-not-allowed disabled:opacity-60'
const FILE_INPUT =
  'block w-full text-sm text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-800 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-slate-100 hover:file:bg-slate-700'

type Message = { text: string; failed: boolean } | null

interface ProfileCvProps {
  /** Null while the profile has not been saved: the CV needs a profile. */
  profile: Profile | null
  onChange: (profile: Profile) => void
}

/** The downloadable CV of the presentation (HU035): upload, replace or remove a PDF. */
export function ProfileCv({ profile, onChange }: ProfileCvProps) {
  const [message, setMessage] = useState<Message>(null)
  const [busy, setBusy] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [confirming, setConfirming] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  const run = async (action: () => Promise<Profile>, done: string) => {
    setBusy(true)
    setMessage(null)
    try {
      onChange(await action())
      setMessage({ text: done, failed: false })
      return true
    } catch (error) {
      setMessage({ text: cvErrorMessage(error), failed: true })
      return false
    } finally {
      setBusy(false)
    }
  }

  const choose = (selected: File | undefined) => {
    const problem = selected ? checkCvFile(selected) : null
    setMessage(problem ? { text: problem, failed: true } : null)
    setFile(selected && !problem ? selected : null)
  }

  const save = async () => {
    if (!file) return
    const replaced = profile?.cvUrl != null
    if (
      await run(
        () => uploadProfileCv(file),
        replaced ? 'CV reemplazado.' : 'CV publicado.',
      )
    ) {
      setFile(null)
      if (input.current) input.current.value = ''
    }
  }

  const remove = async () => {
    await run(removeProfileCv, 'CV eliminado.')
    setConfirming(false)
  }

  return (
    <section aria-labelledby="cv-title" className="mt-10 max-w-3xl">
      <h2 id="cv-title" className="text-xl font-bold">
        CV descargable
      </h2>
      <p className="mt-1 text-sm text-slate-400">
        Un PDF de hasta {MAX_CV_MB} MB. La presentación muestra el botón
        «Descargar CV» mientras haya uno. Cada cambio queda en la auditoría.
      </p>

      {message && (
        <p
          role={message.failed ? 'alert' : 'status'}
          className={`mt-4 rounded-lg border px-3 py-2 text-sm ${
            message.failed
              ? 'border-red-800 bg-red-950 text-red-300'
              : 'border-emerald-800 bg-emerald-950 text-emerald-200'
          }`}
        >
          {message.text}
        </p>
      )}

      {profile ? (
        <div className="mt-4 rounded-lg border border-slate-800 p-4">
          {profile.cvUrl ? (
            <p className="text-sm text-slate-300">
              CV publicado:{' '}
              <a
                href={profile.cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-sky-400 underline-offset-2 hover:underline"
              >
                ver el PDF actual
              </a>
            </p>
          ) : (
            <p className="rounded-lg border border-dashed border-slate-700 px-4 py-6 text-center text-sm text-slate-400">
              Sin CV. La presentación no muestra el botón «Descargar CV».
            </p>
          )}

          <label
            htmlFor="cv-file"
            className="mt-4 mb-1 block text-sm font-medium text-slate-200"
          >
            {profile.cvUrl ? 'Nuevo CV' : 'Archivo del CV'}
          </label>
          <input
            ref={input}
            id="cv-file"
            type="file"
            accept={CV_ACCEPT}
            className={FILE_INPUT}
            onChange={(event) => choose(event.target.files?.[0])}
          />
          <div className="mt-3 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={!file || busy}
              onClick={() => void save()}
              className={`${BUTTON} bg-sky-600 text-white hover:bg-sky-500`}
            >
              {profile.cvUrl ? 'Reemplazar CV' : 'Subir CV'}
            </button>
            {profile.cvUrl && (
              <button
                type="button"
                disabled={busy}
                onClick={() => setConfirming(true)}
                className={`${BUTTON} border border-red-800 text-red-300 hover:bg-red-950`}
              >
                Quitar CV
              </button>
            )}
          </div>
        </div>
      ) : (
        <p className="mt-4 rounded-lg border border-dashed border-slate-700 px-4 py-6 text-center text-sm text-slate-400">
          Guarda el perfil para poder subir un CV.
        </p>
      )}

      {confirming && (
        <ConfirmDialog
          title="Quitar el CV"
          message="La presentación dejará de mostrar el botón «Descargar CV»."
          confirmLabel="Quitar"
          busy={busy}
          error={null}
          onConfirm={() => void remove()}
          onCancel={() => setConfirming(false)}
        />
      )}
    </section>
  )
}
