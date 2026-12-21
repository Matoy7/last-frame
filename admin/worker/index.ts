import { checkPassword, sessionCookie, signedIn, signedOutCookie, type Env } from './auth.ts'
import { supabaseAnonKey, supabaseUrl } from '../../src/config/supabase.ts'
import { commit, deployState, readFile, readFolder, readRaw, type Change } from './github.ts'

const json = (data: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers } })
const fail = (message: string, status = 400) => json({ error: message }, status)

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const SECTIONS = ['reviews', 'opinion', 'events']
const FEATURED_MAX = 5

interface Upload {
  /** File name inside content/uploads, e.g. "dune-abc12.jpg" or "reviewers/anat-sade.jpg". */
  name: string
  base64: string
}

interface Home {
  featured: string[]
  spotlight: string
  topics: { items: string[] }[]
}

function checkUploads(uploads: unknown): Upload[] {
  if (uploads === undefined) return []
  if (!Array.isArray(uploads)) throw new Error('קבצי התמונה לא תקינים')
  return uploads.map((u) => {
    if (typeof u?.name !== 'string' || !/^(reviewers\/)?[a-z0-9-]+\.(jpg|jpeg|png|webp)$/.test(u.name) || typeof u.base64 !== 'string')
      throw new Error('שם קובץ תמונה לא תקין')
    if (u.base64.length > 14_000_000) throw new Error('התמונה גדולה מדי')
    return { name: u.name, base64: u.base64 }
  })
}

/** Server-side check of what the admin sends: the browser is never trusted. */
function checkArticle(a: Record<string, unknown>) {
  const problems: string[] = []
  if (typeof a.slug !== 'string' || !SLUG.test(a.slug)) problems.push('כתובת הכתבה יכולה להכיל רק אותיות באנגלית, ספרות ומקפים')
  if (!SECTIONS.includes(a.section as string)) problems.push('סוג הכתבה לא תקין')
  if (!Array.isArray(a.lines) || !a.lines.length || a.lines.some((l) => typeof l !== 'string' || !l.trim())) problems.push('חסרה כותרת')
  for (const f of ['deck', 'summary', 'reviewer', 'date', 'kicker'] as const) if (typeof a[f] !== 'string' || !(a[f] as string).trim()) problems.push(`חסר שדה: ${f}`)
  if (typeof a.date === 'string' && !/^\d{4}-\d{2}-\d{2}$/.test(a.date)) problems.push('תאריך לא תקין')
  if (!['draft', 'published'].includes(a.status as string)) problems.push('סטטוס לא תקין')
  if (!Array.isArray(a.body) || !a.body.length) problems.push('גוף הכתבה ריק')
  if (a.score !== undefined && (typeof a.score !== 'number' || a.score < 0.5 || a.score > 5 || (a.score * 2) % 1)) problems.push('ציון לא תקין')
  if (JSON.stringify(a).length > 400_000) problems.push('הכתבה ארוכה מדי')
  return problems
}

async function loadHome(env: Env): Promise<Home> {
  return JSON.parse((await readFile(env, 'content/home.json')) ?? '{"featured":[],"spotlight":"","topics":[]}')
}
const homeChange = (home: Home): Change => ({ path: 'content/home.json', content: JSON.stringify(home, null, 2) + '\n' })
const withoutSlug = (home: Home, slug: string): Home => ({
  ...home,
  featured: home.featured.filter((s) => s !== slug),
  topics: home.topics.map((t) => ({ ...t, items: t.items.filter((s) => s !== slug) })),
})
const uploadChanges = (uploads: Upload[]): Change[] => uploads.map((u) => ({ path: `content/uploads/${u.name}`, content: u.base64, binary: true }))

async function api(request: Request, env: Env, path: string): Promise<Response> {
  const method = request.method

  if (path === '/api/login' && method === 'POST') {
    const { user, password } = (await request.json().catch(() => ({}))) as { user?: string; password?: string }
    if (!(await checkPassword(env, String(user ?? ''), String(password ?? '')))) return fail('שם המשתמש או הסיסמה שגויים', 401)
    return json({ ok: true }, 200, { 'Set-Cookie': await sessionCookie(env) })
  }
  if (path === '/api/logout' && method === 'POST') return json({ ok: true }, 200, { 'Set-Cookie': signedOutCookie })

  // Everything below needs a signed-in session, checked here on the server.
  if (!(await signedIn(env, request))) return fail('נדרשת התחברות', 401)
  // Writes only from the admin's own page, as JSON.
  if (method !== 'GET' && !request.headers.get('Content-Type')?.includes('application/json')) return fail('בקשה לא תקינה')

  if (path === '/api/me') return json({ ok: true, site: env.SITE_URL })

  if (path === '/api/content' && method === 'GET') {
    const [files, home, reviewers] = await Promise.all([
      readFolder(env, 'content/articles'),
      loadHome(env),
      readFile(env, 'content/reviewers.json'),
    ])
    const articles = Object.values(files).map((t) => JSON.parse(t))
    return json({ articles, home, reviewers: JSON.parse(reviewers ?? '[]') })
  }

  if (path === '/api/dashboard' && method === 'GET') {
    if (!env.ANALYTICS_TOKEN) return json({ configured: false })
    const days = Math.min(365, Math.max(1, Number(new URL(request.url).searchParams.get('days')) || 30))
    const res = await fetch(`${supabaseUrl}/rest/v1/rpc/admin_dashboard`, {
      method: 'POST',
      headers: { apikey: supabaseAnonKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: env.ANALYTICS_TOKEN, days }),
    })
    if (!res.ok) {
      console.error('dashboard', res.status, await res.text())
      return fail('לא הצלחנו לקרוא את הנתונים. בדקו ש־analytics.sql הורץ ושהמפתח ANALYTICS_TOKEN נכון.', 502)
    }
    return json({ configured: true, ...((await res.json()) as object) })
  }

  if (path === '/api/comments' && method === 'GET') {
    if (!env.ANALYTICS_TOKEN) return json({ configured: false })
    const res = await fetch(`${supabaseUrl}/rest/v1/rpc/admin_comments`, {
      method: 'POST',
      headers: { apikey: supabaseAnonKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: env.ANALYTICS_TOKEN }),
    })
    if (!res.ok) {
      console.error('comments', res.status, await res.text())
      return fail('לא הצלחנו לקרוא את התגובות. בדקו ש־comments-admin.sql הורץ ב־Supabase.', 502)
    }
    return json({ configured: true, comments: await res.json() })
  }

  const comment = path.match(/^\/api\/comments\/([0-9a-f-]{36})$/)
  if (comment && method === 'DELETE') {
    if (!env.ANALYTICS_TOKEN) return fail('חסר ANALYTICS_TOKEN', 400)
    const res = await fetch(`${supabaseUrl}/rest/v1/rpc/admin_delete_comment`, {
      method: 'POST',
      headers: { apikey: supabaseAnonKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: env.ANALYTICS_TOKEN, comment_id: comment[1] }),
    })
    if (!res.ok) {
      console.error('delete comment', res.status, await res.text())
      return fail('המחיקה נכשלה. בדקו ש־comments-admin.sql הורץ ב־Supabase.', 502)
    }
    return json({ removed: await res.json() })
  }

  if (path === '/api/deploy' && method === 'GET') return json(await deployState(env))

  const upload = path.match(/^\/api\/uploads\/((?:reviewers\/)?[a-z0-9-]+\.(?:jpg|jpeg|png|webp))$/)
  if (upload && method === 'GET') {
    const res = await readRaw(env, `content/uploads/${upload[1]}`)
    if (!res.ok) return fail('לא נמצא', 404)
    return new Response(res.body, { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, max-age=3600' } })
  }

  const match = path.match(/^\/api\/articles\/([a-z0-9-]+)$/)
  if (match) {
    const slug = match[1]
    const file = `content/articles/${slug}.json`

    if (method === 'PUT') {
      const body = (await request.json()) as { article: Record<string, unknown>; isNew: boolean; featured?: boolean; uploads?: unknown }
      const article = body.article
      if (article?.slug !== slug) return fail('כתובת הכתבה לא תואמת')
      const problems = checkArticle(article)
      if (problems.length) return fail(problems.join('\n'))
      const uploads = checkUploads(body.uploads)
      const existing = await readFile(env, file)
      if (body.isNew && existing) return fail('כבר קיימת כתבה בכתובת הזאת. בחרו כתובת אחרת.', 409)
      if (!body.isNew && !existing) return fail('הכתבה לא נמצאה', 404)
      const changes: Change[] = [{ path: file, content: JSON.stringify(article, null, 2) + '\n' }, ...uploadChanges(uploads)]
      if (body.featured !== undefined) {
        const home = await loadHome(env)
        const on = home.featured.includes(slug)
        if (body.featured && !on) changes.push(homeChange({ ...home, featured: [slug, ...home.featured].slice(0, FEATURED_MAX) }))
        if (!body.featured && on) changes.push(homeChange({ ...home, featured: home.featured.filter((s) => s !== slug) }))
      }
      const title = (article.lines as string[]).join(' ')
      const verb = body.isNew ? 'Add' : 'Update'
      return json({ ok: true, sha: await commit(env, `${verb} ${article.status === 'draft' ? 'draft' : 'article'}: ${title}`, changes) })
    }

    if (method === 'DELETE') {
      const existing = await readFile(env, file)
      if (!existing) return fail('הכתבה לא נמצאה', 404)
      const home = await loadHome(env)
      const title = JSON.parse(existing).lines.join(' ')
      return json({ ok: true, sha: await commit(env, `Delete article: ${title}`, [{ path: file }, homeChange(withoutSlug(home, slug))]) })
    }
  }

  if (path === '/api/reviewers' && method === 'PUT') {
    const body = (await request.json()) as { reviewers: { id: string; name: string; bio: string }[]; uploads?: unknown }
    if (!Array.isArray(body.reviewers) || body.reviewers.some((r) => !SLUG.test(r.id) || !r.name?.trim()))
      return fail('פרטי הכותבים לא תקינים: לכל כותב צריך שם וכתובת באנגלית')
    const uploads = checkUploads(body.uploads)
    const clean = body.reviewers.map(({ id, name, bio }) => ({ id, name: name.trim(), bio: (bio ?? '').trim() }))
    const changes = [{ path: 'content/reviewers.json', content: JSON.stringify(clean, null, 2) + '\n' }, ...uploadChanges(uploads)]
    return json({ ok: true, sha: await commit(env, 'Update writers', changes) })
  }

  return fail('לא נמצא', 404)
}

export default {
  async fetch(request: Request, rawEnv: Env): Promise<Response> {
    const env: Env = { ...rawEnv, REPO: rawEnv.REPO || 'Matoy7/last-frame', BRANCH: rawEnv.BRANCH || 'main', SITE_URL: rawEnv.SITE_URL || 'https://lastframe.co.il' }
    const url = new URL(request.url)
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request)
    try {
      return await api(request, env, url.pathname)
    } catch (e) {
      console.error(e)
      return fail('משהו השתבש בשמירה. נסו שוב בעוד רגע.', 500)
    }
  },
} satisfies ExportedHandler<Env>
