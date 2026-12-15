export const site = {
  name: 'הפריים האחרון',
  tagline: 'ביקורות קולנוע ישראלי ועולמי',
}

export interface PageMeta {
  path: string
  /** Label in the main navigation; pages without one are reachable from links only. */
  nav?: string
  title: string
}

export const pages: PageMeta[] = [
  { path: '/', nav: 'בית', title: site.tagline },
  { path: '/reviews', nav: 'ביקורות', title: 'ביקורות' },
  { path: '/lists', nav: 'רשימות מומלצות', title: 'רשימות מומלצות' },
  { path: '/festivals', nav: 'פסטיבלים', title: 'פסטיבלים' },
  { path: '/articles', nav: 'מאמרים', title: 'מאמרים' },
  { path: '/about', nav: 'על האתר', title: 'על האתר' },
  { path: '/topics', title: 'כל הנושאים' },
  { path: '/israeli', title: 'קולנוע ישראלי' },
  { path: '/world', title: 'קולנוע עולמי' },
  { path: '/documentary', title: 'דוקומנטרי' },
]

export const navItems = pages.filter((p): p is PageMeta & { nav: string } => Boolean(p.nav))

export const link = (path: string) => {
  const page = pages.find((p) => p.path === path)
  if (!page) throw new Error(`Unknown page: ${path}`)
  return { path, label: page.nav ?? page.title }
}

export const footerColumns = [
  { title: 'קטגוריות', links: ['/reviews', '/israeli', '/world', '/documentary'].map(link) },
  { title: 'עוד באתר', links: ['/festivals', '/lists', '/articles', '/about'].map(link) },
]

/** Fill in the profile addresses: an icon becomes a link as soon as it has one. */
export const socialProfiles = [
  { id: 'facebook', label: 'פייסבוק', url: '' },
  { id: 'instagram', label: 'אינסטגרם', url: '' },
  { id: 'youtube', label: 'יוטיוב', url: '' },
] as const satisfies readonly { id: string; label: string; url: string }[]
