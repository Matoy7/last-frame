import type { SVGProps } from 'react'
import ArrowSvg from '../assets/icons/arrow.svg?react'
import CalendarSvg from '../assets/icons/calendar.svg?react'
import ClockSvg from '../assets/icons/clock.svg?react'
import CloseSvg from '../assets/icons/close.svg?react'
import CommentSvg from '../assets/icons/comment.svg?react'
import FacebookSvg from '../assets/icons/facebook.svg?react'
import InstagramSvg from '../assets/icons/instagram.svg?react'
import LikeSvg from '../assets/icons/like.svg?react'
import MenuSvg from '../assets/icons/menu.svg?react'
import PlusSvg from '../assets/icons/plus.svg?react'
import ReplySvg from '../assets/icons/reply.svg?react'
import SearchSvg from '../assets/icons/search.svg?react'
import StarSvg from '../assets/icons/star.svg?react'
import YouTubeSvg from '../assets/icons/youtube.svg?react'

const decorative = { 'aria-hidden': true, focusable: false } as const
type Props = SVGProps<SVGSVGElement>

export const ArrowIcon = (p: Props) => <ArrowSvg {...decorative} {...p} />
export const CalendarIcon = (p: Props) => <CalendarSvg {...decorative} {...p} />
export const ClockIcon = (p: Props) => <ClockSvg {...decorative} {...p} />
export const CloseIcon = (p: Props) => <CloseSvg {...decorative} {...p} />
export const CommentIcon = (p: Props) => <CommentSvg {...decorative} {...p} />
export const FacebookIcon = (p: Props) => <FacebookSvg {...decorative} {...p} />
export const InstagramIcon = (p: Props) => <InstagramSvg {...decorative} {...p} />
export const LikeIcon = (p: Props) => <LikeSvg {...decorative} {...p} />
export const MenuIcon = (p: Props) => <MenuSvg {...decorative} {...p} />
export const PlusIcon = (p: Props) => <PlusSvg {...decorative} {...p} />
export const ReplyIcon = (p: Props) => <ReplySvg {...decorative} {...p} />
export const SearchIcon = (p: Props) => <SearchSvg {...decorative} {...p} />
export const StarIcon = (p: Props) => <StarSvg {...decorative} {...p} />
export const YouTubeIcon = (p: Props) => <YouTubeSvg {...decorative} {...p} />
