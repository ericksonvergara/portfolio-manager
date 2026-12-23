import { useEffect, useState } from 'react'

export type LogoLookup = (name: string) => string | null

const NO_LOGOS: LogoLookup = () => null

/**
 * The logos are heavy (HU036), so they live in their own chunk that is loaded only when the
 * technologies are shown. Null while it loads; if it cannot be loaded every card shows its initial.
 */
export function useTechnologyLogos(): LogoLookup | null {
  const [lookup, setLookup] = useState<LogoLookup | null>(null)

  useEffect(() => {
    let active = true
    import('./technologyLogos')
      .then((module) => module.technologyLogo)
      .catch(() => NO_LOGOS)
      .then((found) => {
        if (active) setLookup(() => found)
      })
    return () => {
      active = false
    }
  }, [])

  return lookup
}
