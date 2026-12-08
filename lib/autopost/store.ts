import { randomUUID } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { mergePosts, parsePostFile, readBlobPosts, readLocalPosts } from '@/lib/blog'
import { LOCKS_PREFIX, POSTS_PREFIX, lockPath, postPath, slugFromPath, vercelBlobOps, type BlobOps } from './blob'
import { buildPostFile, type LockResult, type PostMeta, type PostStore, type Topic } from './generate'

/**
 * 記事の保存先（lib/autopost/generate.ts の runDailyPost が使う）。
 * - BlobStore … 本番（2026-12-07 から）。Vercel Cron が書く。Vercel Blob の blog/posts/<日付>/<slug>.md
 * - FileStore … 手で動かす GitHub Actions（legacy）。content/blog/<日付>-<slug>.md に書く（もとのスクリプトと同じ）
 */

const toPostMeta = (p: PostMeta): PostMeta => ({ slug: p.slug, title: p.title, tags: p.tags, category: p.category, date: p.date })

/** その日（日本時間）の content/blog の記事（12/5 までの自動投稿。前付けの date か、ファイル名の先頭の日付で見る） */
function todaysLocalPost(today: string, dir?: string): { slug: string; title: string } | null {
  const target = dir ?? path.join(process.cwd(), 'content/blog')
  if (!fs.existsSync(/* turbopackIgnore: true */ target)) {
    readLocalPosts(target) // 本番の関数の中でフォルダーが無ければ投げる（二重投稿の確かめを素通りさせない）
    return null
  }
  const named = fs.readdirSync(/* turbopackIgnore: true */ target).find((f) => f.startsWith(`${today}-`) && f.endsWith('.md'))
  if (named) {
    const post = parsePostFile(fs.readFileSync(path.join(/* turbopackIgnore: true */ target, named), 'utf-8'), named)
    return { slug: post?.slug ?? named.replace(/\.md$/, ''), title: post?.title ?? '' }
  }
  const dated = readLocalPosts(target).find((p) => p.date === today)
  return dated ? { slug: dated.slug, title: dated.title } : null
}

/**
 * content/blog に書く（2026-12-05 までの本番：GitHub Actions が書いて main へ push → Vercel が公開。GitHub の制限で止まった）。
 * その日の記事が content/blog にあれば書かない（Vercel Blob の記事は見えないので、動かすのは Vercel Cron を止めたときだけ）。
 * dir を渡すと、そのフォルダに書く（試験用）
 */
export class FileStore implements PostStore {
  kind = 'file' as const
  constructor(private readonly dir = path.join(process.cwd(), 'content/blog')) {}

  async acquireLock(today: string, force = false): Promise<LockResult> {
    const done = todaysLocalPost(today, this.dir)
    if (done && !force) return { ok: false, reason: `今日の記事は content/blog にあります（${done.slug}）` }
    return { ok: true, ref: 'file' }
  }

  async listExistingSlugs(): Promise<string[]> {
    return readLocalPosts(this.dir).map((p) => p.slug)
  }

  async listExistingPosts(): Promise<PostMeta[]> {
    return readLocalPosts(this.dir).map(toPostMeta)
  }

  async save(_ref: string, { today, topic, body }: { today: string; topic: Topic; body: string }) {
    const filename = `${today}-${topic.slug}.md`
    if (!fs.existsSync(/* turbopackIgnore: true */ this.dir)) fs.mkdirSync(/* turbopackIgnore: true */ this.dir, { recursive: true })
    fs.writeFileSync(path.join(/* turbopackIgnore: true */ this.dir, filename), buildPostFile(topic, body, today), 'utf-8')
    return { slug: topic.slug, path: `content/blog/${filename}` }
  }

  async release() {}
}

/** 鍵がこれより古ければ、止まった実行の残りとみなす（関数の上限 maxDuration 800 秒より長く） */
export const LOCK_STALE_MS = 15 * 60 * 1000

/**
 * Vercel Blob に書く（**2026-12-07 から本番**。Vercel Cron → app/api/cron/daily-post/route.ts → runDailyPost → ここ）。置き方は lib/autopost/blob.ts。
 * 二重投稿の防止（Vercel Cron は「同じ回を2回呼ぶことがある」「失敗しても再試行しない」と公式の説明にある）：
 *   1. その日（日本時間）の記事が Blob か content/blog にあれば、何もしない（force を除く）
 *   2. その日の鍵（blog/locks/<日付>.json）を「無いときだけ作る」。あれば、15分以内は実行中として何もしない。
 *      15分より古い鍵（関数の上限で止まった実行の残り）は、ETag が同じときだけ書き換えて引き継ぐ（2つが同時に引き継がない）
 *   3. 鍵を取ったあとと、保存の直前に、もう一度その日の記事を探す。記事は「無いときだけ作る」（上書きしない）
 * 終わったら（公開・見送り・失敗のどれでも）鍵を消す → 予備の回がすぐやり直せる。
 */
export class BlobStore implements PostStore {
  kind = 'blob' as const
  private force = false
  private readonly runId = randomUUID()
  /** ops・localDir は試験用（既定は本物の Vercel Blob と content/blog） */
  constructor(
    private readonly ops: BlobOps = vercelBlobOps(),
    private readonly localDir?: string,
  ) {}

  /** その日の記事（Blob → content/blog の順に探す）。公開の確認と二重投稿の防止に使う */
  async todaysPost(today: string): Promise<{ slug: string; title: string; source: 'blob' | 'local' } | null> {
    const entries = (await this.ops.list(`${POSTS_PREFIX}${today}/`)).filter((e) => e.pathname.endsWith('.md'))
    for (const e of entries) {
      let slug = slugFromPath(e.pathname)
      let title = ''
      try {
        const raw = await this.ops.read(e.pathname)
        const post = raw ? parsePostFile(raw, `${slug}.md`) : null
        if (post) ({ slug, title } = post)
      } catch {
        // 読めない記事でも「その日の記事がある」には数える（二重投稿にしない）
      }
      return { slug, title, source: 'blob' }
    }
    const local = todaysLocalPost(today, this.localDir)
    return local ? { ...local, source: 'local' } : null
  }

  async acquireLock(today: string, force = false): Promise<LockResult> {
    this.force = force
    if (!force) {
      const done = await this.todaysPost(today)
      if (done) return { ok: false, reason: `今日の自動投稿は公開済みです（${done.slug}）` }
    }
    const lock = await this.takeLock(today, force)
    if (!lock.ok || force) return lock
    // 鍵を取る間に、ほかの実行が公開を終えて鍵を消していた場合
    const done = await this.todaysPost(today)
    if (done) {
      await this.release(lock.ref)
      return { ok: false, reason: `今日の自動投稿は公開済みです（${done.slug}）` }
    }
    return lock
  }

  private async takeLock(today: string, force: boolean): Promise<LockResult> {
    const p = lockPath(today)
    const body = JSON.stringify({ runId: this.runId, startedAt: new Date().toISOString() })
    if ((await this.ops.create(p, body, 'application/json')) === 'created') return { ok: true, ref: p }
    const held = await this.ops.head(p)
    if (!held) {
      // ちょうど前の実行が終わって消した
      if ((await this.ops.create(p, body, 'application/json')) === 'created') return { ok: true, ref: p }
      return { ok: false, reason: '同じ時刻に別の実行が始まったため、こちらは止めました' }
    }
    if (Date.now() - Date.parse(held.uploadedAt) < LOCK_STALE_MS && !force) {
      // 自分が置いた鍵が、送り直しで「すでにある」と返った場合は、自分の鍵
      const raw = await this.ops.read(p, { fresh: true }).catch(() => null)
      if (raw?.includes(this.runId)) return { ok: true, ref: p }
      return { ok: false, reason: '今日の自動投稿が実行中です' }
    }
    if ((await this.ops.replace(p, body, 'application/json', held.etag)) === 'replaced') return { ok: true, ref: p }
    return { ok: false, reason: '同じ時刻に別の実行が始まったため、こちらは止めました' }
  }

  /** content/blog と Blob の記事の slug（同じ slug は1つ） */
  async listExistingSlugs(): Promise<string[]> {
    return (await this.listExistingPosts()).map((p) => p.slug)
  }

  /** content/blog と Blob の記事（同じ slug は content/blog を優先。日付の新しい順） */
  async listExistingPosts(): Promise<PostMeta[]> {
    const fromBlob = await readBlobPosts(await this.ops.list(POSTS_PREFIX), (e) => this.ops.read(e.pathname))
    return mergePosts(readLocalPosts(this.localDir), fromBlob).map(toPostMeta)
  }

  async save(ref: string, { today, topic, body }: { today: string; topic: Topic; body: string }) {
    try {
      if (!this.force) {
        const done = await this.todaysPost(today)
        if (done) {
          throw new Error(`保存の直前に、同じ日の記事が見つかりました（${done.slug}）。ほかの実行が先に公開したため、こちらは保存しません`)
        }
      }
      // 題材は既にある slug を避けて選んでいる。同じ日に force で2本目を書いたときなどだけ、番号を付ける
      const taken = new Set(await this.listExistingSlugs())
      let slug = topic.slug
      for (let i = 2; taken.has(slug); i++) slug = `${topic.slug}-${i}`
      const file = buildPostFile({ ...topic, slug }, body, today)
      // サイトと同じ読み方で読み戻せることを確かめてから置く
      const back = parsePostFile(file, `${slug}.md`)
      if (!back || back.slug !== slug || back.title !== topic.title || back.date !== today) {
        throw new Error(`保存する記事をサイトと同じ読み方で読み戻せませんでした（${slug}）`)
      }
      const p = postPath(today, slug)
      if ((await this.ops.create(p, file, 'text/markdown; charset=utf-8')) === 'exists') {
        throw new Error(`同じ名前の記事がすでにあります（${p}）`)
      }
      return { slug, path: p }
    } finally {
      await this.release(ref)
    }
  }

  async release(ref: string) {
    if (!ref.startsWith(LOCKS_PREFIX)) return
    await this.ops
      .remove(ref)
      .catch((e) => console.warn('[blog] 鍵を消せませんでした（15分たつと、次の実行が古い鍵として引き継ぎます）', e))
  }
}
