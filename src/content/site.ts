export const site = {
  name: 'הפריים האחרון',
  /** Under the name on the homepage and in the footer. */
  subtitle: 'ביקורות ושאר מחשבות על קולנוע',
  tagline: 'ביקורות קולנוע ישראלי ועולמי',
  description: 'מגזין קולנוע עצמאי: ביקורות קולנוע ישראלי ועולמי, דעות ואירועים.',
  /** Used for link previews, which need full addresses. Change it when moving to a custom domain. */
  origin: 'https://matoy7.github.io',
}

export interface PageMeta {
  path: string
  /** Label in the main navigation; pages without one are reachable from links only. */
  nav?: string
  title: string
  /** Working page: not linked from the site and kept out of search engines. */
  internal?: boolean
}

export const pages: PageMeta[] = [
  { path: '/', nav: 'בית', title: site.tagline },
  { path: '/reviews', nav: 'ביקורות', title: 'ביקורות' },
  { path: '/opinions', nav: 'דעות', title: 'דעות' },
  { path: '/events', nav: 'אירועים', title: 'אירועים' },
  { path: '/about', nav: 'על האתר', title: 'על האתר' },
  { path: '/topics', title: 'כל הנושאים' },
  { path: '/design-system', title: 'מערכת העיצוב', internal: true },
]

/** Article addresses that were renamed: the old link opens the new one. */
export const renamedArticles: Record<string, string> = {
  'klynt-aystvvd-haysh-shla-hyh-tzryk-lvmr-hrbh': 'clint-eastwood',
}

/** Former addresses, kept so links shared before the sections were renamed still work. */
export const redirects: Record<string, string> = {
  '/lists': '/opinions',
  '/articles': '/opinions',
  '/festivals': '/events',
  '/israeli': '/reviews',
  '/world': '/reviews',
  '/documentary': '/reviews',
}

export const navItems = pages.filter((p): p is PageMeta & { nav: string } => Boolean(p.nav))

export const link = (path: string) => {
  const page = pages.find((p) => p.path === path)
  if (!page) throw new Error(`Unknown page: ${path}`)
  return { path, label: page.nav ?? page.title }
}

/** Every section of the site, for the desktop menu. */
export const menuColumns = [
  { title: 'מדורים', links: ['/reviews', '/opinions', '/events'].map(link) },
  { title: 'עוד באתר', links: ['/about'].map(link) },
]

/** Fill in the profile addresses: an icon becomes a link as soon as it has one. */
export const socialProfiles = [
  { id: 'facebook', label: 'פייסבוק', url: '' },
  { id: 'instagram', label: 'אינסטגרם', url: '' },
  { id: 'youtube', label: 'יוטיוב', url: '' },
] as const satisfies readonly { id: string; label: string; url: string }[]
