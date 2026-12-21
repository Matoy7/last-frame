// Sign-in: the user name and password are Cloudflare secrets, never in the code or the browser.
// A signed-in browser holds a session cookie, signed with a key that changes with the password.
export interface Env {
  ADMIN_USER: string
  ADMIN_PASSWORD: string
  GITHUB_TOKEN: string
  /** Key of the dashboard numbers, made by supabase/analytics.sql. */
  ANALYTICS_TOKEN?: string
  REPO: string
  BRANCH: string
  SITE_URL: string
  ASSETS: Fetcher
}

const COOKIE = 'lf_session'
const HOURS = 12
const enc = new TextEncoder()
const b64url = (buf: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

async function key(env: Env) {
  const raw = await crypto.subtle.digest('SHA-256', enc.encode(`${env.ADMIN_PASSWORD}\u0000${env.GITHUB_TOKEN}`))
  return crypto.subtle.importKey('raw', raw, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify'])
}

/** Compares in constant time, so the answer time says nothing about the password. */
async function same(a: string, b: string) {
  const [x, y] = await Promise.all([a, b].map((s) => crypto.subtle.digest('SHA-256', enc.encode(s))))
  return crypto.subtle.timingSafeEqual(x, y)
}

export async function checkPassword(env: Env, user: string, password: string) {
  if (!env.ADMIN_USER || !env.ADMIN_PASSWORD) return false
  const ok = (await same(user, env.ADMIN_USER)) && (await same(password, env.ADMIN_PASSWORD))
  if (!ok) await new Promise((r) => setTimeout(r, 1500)) // slows down guessing
  return ok
}

export async function sessionCookie(env: Env) {
  if (!env.ADMIN_PASSWORD || !env.GITHUB_TOKEN) throw new Error('not configured')
  const payload = b64url(enc.encode(JSON.stringify({ exp: Date.now() + HOURS * 3600_000 })))
  const sig = b64url(await crypto.subtle.sign('HMAC', await key(env), enc.encode(payload)))
  return `${COOKIE}=${payload}.${sig}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${HOURS * 3600}`
}

export const signedOutCookie = `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`

export async function signedIn(env: Env, request: Request) {
  if (!env.ADMIN_USER || !env.ADMIN_PASSWORD || !env.GITHUB_TOKEN) return false // not set up yet: nobody gets in
  const value = request.headers.get('Cookie')?.match(new RegExp(`${COOKIE}=([^;]+)`))?.[1]
  if (!value) return false
  const [payload, sig] = value.split('.')
  if (!payload || !sig) return false
  const bytes = Uint8Array.from(atob(sig.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
  if (!(await crypto.subtle.verify('HMAC', await key(env), bytes, enc.encode(payload)))) return false
  try {
    return JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))).exp > Date.now()
  } catch {
    return false
  }
}
