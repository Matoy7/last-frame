import { useSyncExternalStore } from 'react'

function mediaQuery(media: string) {
  const query = window.matchMedia(media)
  const subscribe = (onChange: () => void) => {
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }
  return () => useSyncExternalStore(subscribe, () => query.matches)
}

/** The same breakpoints as in the CSS. */
export const usePhone = mediaQuery('(max-width: 639.98px)')
export const useDesktop = mediaQuery('(min-width: 1024px)')
export const useReducedMotion = mediaQuery('(prefers-reduced-motion: reduce)')
