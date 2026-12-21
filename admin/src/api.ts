import type { Article } from '../../src/content/articles.ts'

export type Status = 'draft' | 'published'
export type StoredArticle = Article & { status: Status; position: number }
export interface Writer {
  id: string
  name: string
  bio: string
}
export interface Home {
  featured: string[]
  spotlight: string
  topics: { items: string[] }[]
}
export interface Content {
  articles: StoredArticle[]
  home: Home
  reviewers: Writer[]
}
export interface Upload {
  name: string
  base64: string
}

export interface AdminComment {
  id: string
  parent_id: string | null
  slug: string
  author: string
  body: string
  likes: number
  hidden: boolean
  at: string
}

export interface Dashboard {
  configured: boolean
  days: number
  now_online: number
  views: number
  visitors: number
  new_visitors: number
  sessions: number
  today: { views: number; visitors: number }
  daily: { day: string; views: number; visitors: number; new: number }[]
  devices: Partial<Record<'mobile' | 'tablet' | 'desktop', number>>
  sources: { source: string; visitors: number }[]
  pages: { slug: string; path: string; views: number; visitors: number }[]
  other_pages: { path: string; views: number }[]
  comments_today: number
  comments_period: number
  comments_total: number
  latest_comments: { id: string; slug: string; author: string; body: string; reply: boolean; hidden: boolean; at: string }[]
}

export class SignedOut extends Error {}

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...init,
    credentials: 'same-origin',
    headers: init.body ? { 'Content-Type': 'application/json' } : {},
  })
  const data = await res.json().catch(() => ({}))
  if (res.status === 401 && path !== '/login') throw new SignedOut()
  if (!res.ok) throw new Error(data.error ?? 'משהו השתבש. נסו שוב.')
  return data as T
}

export const api = {
  login: (user: string, password: string) => call('/login', { method: 'POST', body: JSON.stringify({ user, password }) }),
  logout: () => call('/logout', { method: 'POST', body: '{}' }),
  comments: () => call<{ configured: boolean; comments?: AdminComment[] }>('/comments'),
  deleteComment: (id: string) => call<{ removed: number }>(`/comments/${id}`, { method: 'DELETE', body: '{}' }),
  dashboard: (days: number) => call<Dashboard | { configured: false }>(`/dashboard?days=${days}`),
  me: () => call<{ site: string }>('/me'),
  content: () => call<Content>('/content'),
  deploy: () => call<{ status: string; conclusion: string | null; sha: string; at: string } | null>('/deploy'),
  save: (article: StoredArticle, isNew: boolean, featured: boolean | undefined, uploads: Upload[]) =>
    call<{ sha: string }>(`/articles/${article.slug}`, { method: 'PUT', body: JSON.stringify({ article, isNew, featured, uploads }) }),
  remove: (slug: string) => call<{ sha: string }>(`/articles/${slug}`, { method: 'DELETE', body: '{}' }),
  saveWriters: (reviewers: Writer[], uploads: Upload[]) => call<{ sha: string }>('/reviewers', { method: 'PUT', body: JSON.stringify({ reviewers, uploads }) }),
}

/** Scales a picture down to at most 2400 pixels wide, keeping its proportions, ready to upload. */
export async function readPicture(file: File, maxWidth = 2400): Promise<{ base64: string; url: string; width: number; height: number }> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxWidth / bitmap.width)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  const blob = await new Promise<Blob>((r) => canvas.toBlob((b) => r(b!), 'image/jpeg', 0.92))
  const bytes = new Uint8Array(await blob.arrayBuffer())
  let binary = ''
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return { base64: btoa(binary), url: URL.createObjectURL(blob), width: canvas.width, height: canvas.height }
}

export const uniqueName = (base: string) => `${base || 'picture'}-${Date.now().toString(36)}`
