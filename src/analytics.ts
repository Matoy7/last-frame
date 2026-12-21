import { supabaseAnonKey, supabaseUrl } from './config/supabase.ts'

/**
 * Anonymous visit counting for the admin dashboard.
 * No cookies and no IP addresses: a random id kept in this browser tells new visitors from returning ones.
 * Open any page of the site with ?notrack once to stop counting your own visits in that browser.
 */
const VISITOR = 'last-frame:visitor'
const SESSION = 'last-frame:session'
const IGNORE = 'last-frame:ignore'
const BOT = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|whatsapp/i

const id = () => (crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`)

function stored(storage: Storage | undefined, key: string): string {
  try {
    let value = storage?.getItem(key)
    if (!value) {
      value = id()
      storage?.setItem(key, value)
    }
    return value
  } catch {
    return id() // storage blocked: counted as a new visitor each time
  }
}

function sourceOf(): string {
  const ref = document.referrer
  if (!ref) return 'direct'
  try {
    const host = new URL(ref).hostname.replace(/^www\./, '')
    if (host === location.hostname.replace(/^www\./, '')) return ''
    return host.slice(0, 60)
  } catch {
    return 'direct'
  }
}

const device = () => {
  const w = window.innerWidth
  return w < 768 ? 'mobile' : w < 1100 ? 'tablet' : 'desktop'
}

let source: string | undefined
let last = ''

/** Call on every page change, with the path inside the site (for example /article/sirat). */
export function trackView(path: string) {
  if (!supabaseUrl || !supabaseAnonKey || path === last) return
  if (path.startsWith('/design-system')) return
  try {
    if (new URLSearchParams(location.search).has('notrack')) localStorage.setItem(IGNORE, '1')
    if (localStorage.getItem(IGNORE)) return
  } catch {
    // storage blocked: count anyway
  }
  if (BOT.test(navigator.userAgent) || navigator.webdriver) return
  last = path
  // Where the visit came from is read once, on the first page of the visit.
  if (source === undefined) source = sourceOf() || 'direct'
  const clean = path.replace(/\/+$/, '') || '/'
  const slug = clean.startsWith('/article/') ? clean.slice('/article/'.length) : null
  void fetch(`${supabaseUrl}/rest/v1/page_views`, {
    method: 'POST',
    headers: { apikey: supabaseAnonKey, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify({
      visitor_id: stored(window.localStorage, VISITOR),
      session_id: stored(window.sessionStorage, SESSION),
      path: clean.slice(0, 200),
      slug,
      device: device(),
      source,
    }),
    keepalive: true,
  }).catch(() => undefined)
}
