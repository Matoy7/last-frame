import WordmarkSvg from '../assets/illustrations/wordmark.svg?react'

export function Wordmark({ className }: { className?: string }) {
  return <WordmarkSvg className={className} aria-hidden focusable={false} />
}
