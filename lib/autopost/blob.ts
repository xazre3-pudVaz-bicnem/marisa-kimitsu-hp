import { BlobError, BlobNotFoundError, BlobPreconditionFailedError, del, get, head, list, put } from '@vercel/blob'

/**
 * 自動投稿の記事の置き場所：Vercel Blob（非公開のストア marisa-kimitsu-hp-blog・hnd1）。
 *
 * 2026-12-07 から（依頼者の方針）：GitHub のアカウントの制限で Actions も Vercel への push の通知も止まったため、
 * 毎日の記事を Git に書いて push する方式をやめ、Vercel の中で完結させる（Cron → 書く → ここへ保存 → ISR で表示）。
 * 12/5 までの記事は、これまでどおり content/blog（Git）にある。サイトは両方を読む（lib/blog.ts）。
 *
 * 置き方（pathname）
 *   blog/posts/<YYYY-MM-DD>/<slug>.md   … 公開した記事。content/blog と同じ前付けつきの Markdown
 *                                        （そのまま content/blog/<YYYY-MM-DD>-<slug>.md として Git に移せる）。上書きしない
 *   blog/locks/<YYYY-MM-DD>.json        … その日の実行の鍵（同時に2つ動かさない。終われば消す。15分より古い鍵は止まった実行の残り）
 *   blog/runs/<YYYY-MM-DD>/<時刻>-<回>-<結果>-<題材>.json … 毎回の実行の記録（公開・見送り・失敗と理由）
 *                                        題材の補充は <時刻>-topics-<added|skipped|failed>.json
 *   blog/state/topics-auto.json         … 自動で作った題材（lib/autopost/topics.ts。足すだけで消さない）
 *   blog/locks/topics.json              … 題材の補充の鍵（同時に2つ動かさない。終われば消す）
 * 日付はすべて日本時間。
 *
 * 環境変数：BLOB_READ_WRITE_TOKEN（ストアをプロジェクトにつなぐと Vercel が入れる）
 */
export const BLOB_TAG = 'blob-posts'
export const POSTS_PREFIX = 'blog/posts/'
export const LOCKS_PREFIX = 'blog/locks/'
export const RUNS_PREFIX = 'blog/runs/'

export type BlobEntry = { pathname: string; etag: string; uploadedAt: string; size: number }

/** Blob の操作（本物は vercelBlobOps、試験は memoryBlobOps） */
export interface BlobOps {
  list(prefix: string): Promise<BlobEntry[]>
  /** 中身（無ければ null）。fresh は CDN のキャッシュを通さずに読む（上書きするもの＝鍵を読むとき） */
  read(pathname: string, opts?: { fresh?: boolean }): Promise<string | null>
  head(pathname: string): Promise<BlobEntry | null>
  /** 無いときだけ作る。すでにあれば "exists"（上書きしない） */
  create(pathname: string, body: string, contentType: string): Promise<'created' | 'exists'>
  /** ETag が同じときだけ書き換える。ほかの実行が先に書き換えていれば "conflict" */
  replace(pathname: string, body: string, contentType: string, ifMatch: string): Promise<'replaced' | 'conflict'>
  remove(pathname: string): Promise<void>
}

export const isBlobConfigured = () =>
  Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim() || process.env.BLOB_STORE_ID?.trim())

export const postPath = (date: string, slug: string) => `${POSTS_PREFIX}${date}/${slug}.md`
export const lockPath = (date: string) => `${LOCKS_PREFIX}${date}.json`
export const slugFromPath = (p: string) => p.slice(p.lastIndexOf('/') + 1).replace(/\.md$/, '')
export const dateFromPath = (p: string) => p.slice(POSTS_PREFIX.length, POSTS_PREFIX.length + 10)

export type RunName = { date: string; time: string; slot: string; status: string; topicId?: string }
/** 実行の記録の置き場所。topicId は題材の slug（英小文字・数字・ハイフン。日付の付かないもの） */
export const runPath = (date: string, time: string, slot: string, status: string, topicId?: string) =>
  `${RUNS_PREFIX}${date}/${time}-${slot}-${status}${topicId && /^[a-z0-9-]+$/.test(topicId) ? `-${topicId}` : ''}.json`
/** 実行の記録の名前を読む（形が違えば null） */
export function parseRunPath(p: string): RunName | null {
  const m = p
    .slice(RUNS_PREFIX.length)
    .match(/^(\d{4}-\d{2}-\d{2})\/(\d{6})-([a-z]+)-(published|skipped|draft|failed|added)(?:-([a-z0-9-]+))?\.json$/)
  return m && p.startsWith(RUNS_PREFIX) ? { date: m[1], time: m[2], slot: m[3], status: m[4], topicId: m[5] } : null
}

const toEntry = (b: { pathname: string; etag: string; uploadedAt: Date | string; size?: number | null }): BlobEntry => ({
  pathname: b.pathname,
  etag: b.etag,
  uploadedAt: new Date(b.uploadedAt).toISOString(),
  size: b.size ?? 0,
})

/** 本物の Vercel Blob（非公開）。記事は変えないので、キャッシュの時間は既定（1か月）のまま。鍵だけ 60 秒 */
export function vercelBlobOps(): BlobOps {
  const access = 'private' as const
  const headOf = async (pathname: string): Promise<BlobEntry | null> => {
    try {
      return toEntry(await head(pathname))
    } catch (e) {
      if (e instanceof BlobNotFoundError) return null
      throw e
    }
  }
  return {
    async list(prefix) {
      const out: BlobEntry[] = []
      let cursor: string | undefined
      do {
        const r = await list({ prefix, cursor, limit: 1000 })
        out.push(...r.blobs.map(toEntry))
        cursor = r.hasMore ? r.cursor : undefined
      } while (cursor)
      return out
    },
    async read(pathname, opts) {
      const r = await get(pathname, { access, useCache: !opts?.fresh })
      if (!r || r.statusCode !== 200) return null
      return await new Response(r.stream).text()
    },
    head: headOf,
    async create(pathname, body, contentType) {
      try {
        await put(pathname, body, {
          access,
          contentType,
          allowOverwrite: false,
          ...(pathname.startsWith(LOCKS_PREFIX) ? { cacheControlMaxAge: 60 } : {}),
        })
        return 'created'
      } catch (e) {
        // 「This blob already exists」は bad_request の BlobError で返る（2026-12-07 に白岩Works の本番で確かめた）。
        // 文言に頼り切らず、ほかの誤りでも、そこに物があれば「ある」と答える（送った直後に通信が切れて、SDK が再送したときなど）
        if (e instanceof BlobError && /already exists/i.test(e.message)) return 'exists'
        if (await headOf(pathname).catch(() => null)) return 'exists'
        throw e
      }
    },
    async replace(pathname, body, contentType, ifMatch) {
      try {
        await put(pathname, body, { access, contentType, ifMatch, cacheControlMaxAge: 60 })
        return 'replaced'
      } catch (e) {
        if (e instanceof BlobPreconditionFailedError) return 'conflict'
        throw e
      }
    },
    async remove(pathname) {
      await del(pathname)
    },
  }
}

/** 試験用（メモリーの中）。uploadedAt を書き換えて「止まった実行の古い鍵」を作れる */
export function memoryBlobOps(): BlobOps & {
  files: Map<string, { body: string; etag: string; uploadedAt: string }>
  age(pathname: string, ms: number): void
} {
  const files = new Map<string, { body: string; etag: string; uploadedAt: string }>()
  let n = 0
  const entry = (pathname: string): BlobEntry | null => {
    const f = files.get(pathname)
    return f ? { pathname, etag: f.etag, uploadedAt: f.uploadedAt, size: Buffer.byteLength(f.body) } : null
  }
  const write = (pathname: string, body: string) =>
    files.set(pathname, { body, etag: `"m${++n}"`, uploadedAt: new Date().toISOString() })
  return {
    files,
    age(pathname, ms) {
      const f = files.get(pathname)
      if (f) f.uploadedAt = new Date(Date.parse(f.uploadedAt) - ms).toISOString()
    },
    async list(prefix) {
      return [...files.keys()]
        .filter((p) => p.startsWith(prefix))
        .sort()
        .map((p) => entry(p)!)
    },
    async read(pathname) {
      return files.get(pathname)?.body ?? null
    },
    async head(pathname) {
      return entry(pathname)
    },
    async create(pathname, body) {
      if (files.has(pathname)) return 'exists'
      write(pathname, body)
      return 'created'
    },
    async replace(pathname, body, _type, ifMatch) {
      if (files.get(pathname)?.etag !== ifMatch) return 'conflict'
      write(pathname, body)
      return 'replaced'
    },
    async remove(pathname) {
      files.delete(pathname)
    },
  }
}

/** 少しずつ並べて読む（記事が数百本になっても、一度に数百の要求を出さない） */
export async function mapLimit<T, R>(items: T[], limit: number, fn: (x: T) => Promise<R>): Promise<R[]> {
  const out = new Array<R>(items.length)
  let i = 0
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (i < items.length) {
        const k = i++
        out[k] = await fn(items[k])
      }
    }),
  )
  return out
}
