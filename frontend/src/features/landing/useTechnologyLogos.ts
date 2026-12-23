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
    const load = async () => {
      let found: LogoLookup
      try {
        found = (await import('./technologyLogos')).technologyLogo
      } catch {
        found = NO_LOGOS
      }
      if (active) setLookup(() => found)
    }
    void load()
    return () => {
      active = false
    }
  }, [])

  return lookup
}
