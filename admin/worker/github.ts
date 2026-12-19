// The site's content lives in its GitHub repository. Every save is one commit; the commit
// starts the site's build, which publishes it. The editor never sees any of this.
import type { Env } from './auth.ts'

const api = 'https://api.github.com'

async function gh<T>(env: Env, path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(path.startsWith('http') ? path : `${api}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'last-frame-admin',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
    },
  })
  if (!res.ok) throw new Error(`GitHub ${res.status}: ${(await res.text()).slice(0, 300)}`)
  return res.status === 204 ? (undefined as T) : res.json()
}

const decode = (b64: string) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\n/g, '')), (c) => c.charCodeAt(0)))

/** All the text files of a folder, read in one request (GitHub GraphQL), or file by file if that fails. */
export async function readFolder(env: Env, folder: string): Promise<Record<string, string>> {
  try {
    return await readFolderGraphql(env, folder)
  } catch {
    const tree = await gh<{ tree: { path: string; type: string; sha: string }[] }>(env, `/repos/${env.REPO}/git/trees/${env.BRANCH}:${folder}`)
    const files = tree.tree.filter((t) => t.type === 'blob')
    const texts = await Promise.all(files.map((t) => gh<{ content: string }>(env, `/repos/${env.REPO}/git/blobs/${t.sha}`).then((b) => decode(b.content))))
    return Object.fromEntries(files.map((t, i) => [t.path, texts[i]]))
  }
}

async function readFolderGraphql(env: Env, folder: string): Promise<Record<string, string>> {
  const [owner, name] = env.REPO.split('/')
  const query = `query($o:String!,$n:String!,$e:String!){repository(owner:$o,name:$n){object(expression:$e){... on Tree{entries{name object{... on Blob{text}}}}}}}`
  const data = await gh<{ data: { repository: { object: { entries: { name: string; object: { text: string | null } }[] } | null } } }>(env, '/graphql', {
    method: 'POST',
    body: JSON.stringify({ query, variables: { o: owner, n: name, e: `${env.BRANCH}:${folder}` } }),
  })
  const entries = data.data.repository.object?.entries ?? []
  return Object.fromEntries(entries.filter((e) => e.object?.text != null).map((e) => [e.name, e.object.text!]))
}

export async function readFile(env: Env, path: string): Promise<string | null> {
  try {
    const file = await gh<{ content: string }>(env, `/repos/${env.REPO}/contents/${encodeURIComponent(path).replace(/%2F/g, '/')}?ref=${env.BRANCH}`)
    return decode(file.content)
  } catch (e) {
    if (String(e).includes('GitHub 404')) return null
    throw e
  }
}

/** A file's raw bytes, for pictures uploaded since the admin was last built. */
export async function readRaw(env: Env, path: string): Promise<Response> {
  return fetch(`${api}/repos/${env.REPO}/contents/${path}?ref=${env.BRANCH}`, {
    headers: { Authorization: `Bearer ${env.GITHUB_TOKEN}`, Accept: 'application/vnd.github.raw', 'User-Agent': 'last-frame-admin' },
  })
}

export interface Change {
  path: string
  /** Text, or base64 when `binary` is set. Leave out to delete the file. */
  content?: string
  binary?: boolean
}

/** Writes all the changes as one commit on the branch, retrying if the branch moved meanwhile. */
export async function commit(env: Env, message: string, changes: Change[]) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const ref = await gh<{ object: { sha: string } }>(env, `/repos/${env.REPO}/git/ref/heads/${env.BRANCH}`)
    const head = await gh<{ tree: { sha: string } }>(env, `/repos/${env.REPO}/git/commits/${ref.object.sha}`)
    const tree = await Promise.all(
      changes.map(async (c) => {
        if (c.content === undefined) return { path: c.path, mode: '100644', type: 'blob', sha: null }
        const blob = await gh<{ sha: string }>(env, `/repos/${env.REPO}/git/blobs`, {
          method: 'POST',
          body: JSON.stringify(c.binary ? { content: c.content, encoding: 'base64' } : { content: c.content, encoding: 'utf-8' }),
        })
        return { path: c.path, mode: '100644', type: 'blob', sha: blob.sha }
      }),
    )
    const newTree = await gh<{ sha: string }>(env, `/repos/${env.REPO}/git/trees`, {
      method: 'POST',
      body: JSON.stringify({ base_tree: head.tree.sha, tree }),
    })
    const created = await gh<{ sha: string }>(env, `/repos/${env.REPO}/git/commits`, {
      method: 'POST',
      body: JSON.stringify({ message, tree: newTree.sha, parents: [ref.object.sha] }),
    })
    try {
      await gh(env, `/repos/${env.REPO}/git/refs/heads/${env.BRANCH}`, { method: 'PATCH', body: JSON.stringify({ sha: created.sha, force: false }) })
      return created.sha
    } catch (e) {
      if (!String(e).includes('GitHub 422') || attempt === 2) throw e
    }
  }
}

/** State of the latest publishing run of the site. */
export async function deployState(env: Env) {
  const runs = await gh<{ workflow_runs: { status: string; conclusion: string | null; head_sha: string; created_at: string }[] }>(
    env,
    `/repos/${env.REPO}/actions/runs?branch=${env.BRANCH}&per_page=1`,
  )
  const run = runs.workflow_runs[0]
  return run ? { status: run.status, conclusion: run.conclusion, sha: run.head_sha, at: run.created_at } : null
}
