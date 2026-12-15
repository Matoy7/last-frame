import type { SVGProps } from 'react'
import type { TopicTone } from '../content/articles.ts'
import CameraSvg from '../assets/illustrations/camera.svg?react'
import ChairSvg from '../assets/illustrations/directors-chair.svg?react'
import LaurelSvg from '../assets/illustrations/laurel.svg?react'
import PopcornSvg from '../assets/illustrations/popcorn.svg?react'

/*
 * Hand-drawn illustrations. Outline and paper colors are set from CSS with
 * --illustration-ink and --illustration-fill, so one file serves light and dark cards.
 */
const decorative = { 'aria-hidden': true, focusable: false } as const
type Props = SVGProps<SVGSVGElement>

export const CameraIllustration = (p: Props) => <CameraSvg {...decorative} {...p} />
export const PopcornIllustration = (p: Props) => <PopcornSvg {...decorative} {...p} />
export const LaurelIllustration = (p: Props) => <LaurelSvg {...decorative} {...p} />
export const DirectorsChairIllustration = (p: Props) => <ChairSvg {...decorative} {...p} />

export const topicArt: Record<TopicTone, typeof PopcornIllustration> = {
  cream: PopcornIllustration,
  lavender: LaurelIllustration,
  dark: DirectorsChairIllustration,
}
