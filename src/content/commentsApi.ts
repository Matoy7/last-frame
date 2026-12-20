import { supabaseAnonKey, supabaseUrl } from '../config/supabase.ts'
import type { ReviewerId } from './reviewers.ts'
import type { Comment } from './comments.ts'

export const commentsEnabled = Boolean(supabaseUrl && supabaseAnonKey)

interface Row {
  id: string
  parent_id: string | null
  author: string
  body: string
  reviewer: string | null
  likes: number
  created_at: string
}

const headers = { apikey: supabaseAnonKey, Authorization: `Bearer ${supabaseAnonKey}`, 'Content-Type': 'application/json' }

const toComment = (r: Row): Comment => ({
  id: r.id,
  parent: r.parent_id ?? undefined,
  author: r.author,
  reviewer: (r.reviewer as ReviewerId | null) ?? undefined,
  text: r.body,
  likes: r.likes,
  time: r.created_at,
  remote: true,
})

export async function loadComments(slug: string): Promise<Comment[]> {
  const url = `${supabaseUrl}/rest/v1/comments?slug=eq.${encodeURIComponent(slug)}&select=id,parent_id,author,body,reviewer,likes,created_at&order=created_at.asc`
  const res = await fetch(url, { headers })
  if (!res.ok) throw new Error(`comments ${res.status}`)
  return ((await res.json()) as Row[]).map(toComment)
}

export async function addComment(slug: string, author: string, text: string, parent?: string): Promise<Comment> {
  const res = await fetch(`${supabaseUrl}/rest/v1/comments`, {
    method: 'POST',
    headers: { ...headers, Prefer: 'return=minimal' },
    body: JSON.stringify({ slug, author, body: text, parent_id: parent ?? null }),
  })
  if (!res.ok) throw new Error(`comments ${res.status}`)
  // return=minimal: the anon role may not read a row back by id, so reload the list after posting.
  return { id: '', author, text, parent, likes: 0, time: new Date().toISOString() }
}

export async function likeComment(id: string, delta: 1 | -1): Promise<void> {
  const res = await fetch(`${supabaseUrl}/rest/v1/rpc/like_comment`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ comment_id: id, delta }),
  })
  if (!res.ok) throw new Error(`comments ${res.status}`)
}
