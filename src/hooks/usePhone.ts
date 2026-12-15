import { useSyncExternalStore } from 'react'

/** Phones get their own homepage composition. Matches the 640px breakpoint in the CSS. */
const query = window.matchMedia('(max-width: 639.98px)')

const subscribe = (onChange: () => void) => {
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

export const usePhone = () => useSyncExternalStore(subscribe, () => query.matches)
