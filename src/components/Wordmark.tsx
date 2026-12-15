import WordmarkSvg from '../assets/illustrations/wordmark.svg?react'

/** Windows onto the lettering: the full line, or one word at a time for narrow screens. */
const views = {
  full: '75 233 1830 315',
  first: '1035 234 870 274',
  second: '75 234 898 314',
} as const

export function Wordmark({ view = 'full', className }: { view?: keyof typeof views; className?: string }) {
  return <WordmarkSvg viewBox={views[view]} className={className} aria-hidden focusable={false} />
}
