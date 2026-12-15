export const reviewers = {
  'dana-sela': { name: 'דנה סלע', role: 'מבקרת קולנוע' },
  'uri-gal': { name: 'אורי גל', role: 'עורך ראשי' },
  'yael-bar-on': { name: 'יעל בר-און', role: 'מבקרת קולנוע' },
} as const

export type ReviewerId = keyof typeof reviewers
