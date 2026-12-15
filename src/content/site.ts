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
]

export const navItems = pages.filter((p): p is PageMeta & { nav: string } => Boolean(p.nav))
