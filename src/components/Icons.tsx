import type { SVGProps } from 'react'
import ArrowSvg from '../assets/icons/arrow.svg?react'
import CloseSvg from '../assets/icons/close.svg?react'
import MenuSvg from '../assets/icons/menu.svg?react'
import PlaySvg from '../assets/icons/play.svg?react'
import SearchSvg from '../assets/icons/search.svg?react'
import StarSvg from '../assets/icons/star.svg?react'

const decorative = { 'aria-hidden': true, focusable: false } as const
type Props = SVGProps<SVGSVGElement>

export const ArrowIcon = (p: Props) => <ArrowSvg {...decorative} {...p} />
export const CloseIcon = (p: Props) => <CloseSvg {...decorative} {...p} />
export const MenuIcon = (p: Props) => <MenuSvg {...decorative} {...p} />
export const PlayIcon = (p: Props) => <PlaySvg {...decorative} {...p} />
export const SearchIcon = (p: Props) => <SearchSvg {...decorative} {...p} />
export const StarIcon = (p: Props) => <StarSvg {...decorative} {...p} />
