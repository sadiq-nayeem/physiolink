import { useEffect, useState } from 'react'

export function useMediaQuery(query) {
  const get = () => typeof window !== 'undefined' && window.matchMedia(query).matches
  const [matches, setMatches] = useState(get)

  useEffect(() => {
    const mql = window.matchMedia(query)
    const onChange = e => setMatches(e.matches)
    setMatches(mql.matches)
    mql.addEventListener?.('change', onChange) || mql.addListener(onChange)
    return () => {
      mql.removeEventListener?.('change', onChange) || mql.removeListener(onChange)
    }
  }, [query])

  return matches
}

export const useIsDesktop = () => useMediaQuery('(min-width: 768px)')
export const useIsWide = () => useMediaQuery('(min-width: 1024px)')
