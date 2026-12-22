import { useEffect, useState } from 'react'

/*
 * A section counts as visible while it crosses a thin band in the middle of the screen: only one
 * section crosses it at a time, so exactly one navigation item is highlighted (or none, at the top).
 */
const MIDDLE_BAND = '-45% 0px -50% 0px'

/**
 * Id of the section the visitor is looking at (HU032), to highlight it in the navigation.
 * Sections missing from the page are ignored; without IntersectionObserver it returns null.
 */
export function useActiveSection(ids: readonly string[]): string | null {
  const [active, setActive] = useState<string | null>(null)
  const key = ids.join(' ')

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {
      return
    }
    const sections = key
      .split(' ')
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null)

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(entry.target.id)
          } else {
            setActive((current) =>
              current === entry.target.id ? null : current,
            )
          }
        }
      },
      { rootMargin: MIDDLE_BAND },
    )
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [key])

  return active
}
