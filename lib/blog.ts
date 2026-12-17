import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { cache } from 'react'
import { unstable_cache } from 'next/cache'
import {
  BLOB_TAG,
  POSTS_PREFIX,
  isBlobConfigured,
  mapLimit,
  slugFromPath,
  vercelBlobOps,
  type BlobEntry,
} from '@/lib/autopost/blob'
import redirectList from '@/data/redirects.json'
import { checkText, errorsOf } from '@/lib/content-guard'

/**
 * ブログの記事の読み出し口（ページ・sitemap・トップの新着はここだけを使う）。
 * - content/blog/*.md … 2026-12-05 までの記事（GitHub Actions の自動投稿が書いて push した）
 * - Vercel Blob の blog/posts/<日付>/<slug>.md … 2026-12-07 からの自動投稿（Vercel Cron が書く。lib/autopost/）
 * 両方を合わせて日付の新しい順に並べる。同じ slug は content/blog を優先（Blob の記事を Git に移したときに二重にしない）。
 */
const POSTS_DIR = path.join(process.cwd(), 'content/blog')

export const CATEGORY_NAMES: Record<string, string> = {
  kimitsu: '君津・地域情報',
  care: 'ケア・お悩み別',
  menu: 'メニュー紹介',
  lifestyle: 'ライフスタイル',
  beginner: '初めての方へ',
}

export interface BlogPostMeta {
  slug: string
  title: string
  description: string
  date: string
  category: string
  tags: string[]
}

export interface BlogPost extends BlogPostMeta {
  content: string
}

/**
 * 前付けつきの Markdown 1本を記事の形にする（content/blog のファイルと Vercel Blob の記事で共通）。
 * slug は前付けの slug、無ければファイル名（先頭の日付を外す）。slug か題名が無ければ null（一覧に出さない）
 */
export function parsePostFile(raw: string, fileName: string): BlogPost | null {
  const { data, content } = matter(raw)
  const filenameSlug = fileName.replace(/\.md$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, '')
  const slug = (data.slug as string) || filenameSlug
  const title = data.title as string
  if (!slug || !title) return null
  return {
    slug,
    title,
    description: (data.description as string) || '',
    date: (data.date as string) || '',
    category: (data.category as string) || '',
    tags: (data.tags as string[]) || [],
    content,
  }
}

/**
 * content/blog の記事（ファイル名の逆順。壊れたファイルは外す）。dir は試験用。
 * 公開後の描き直し（ISR）と毎日の自動投稿は Vercel の関数の中で読むので、フォルダーが同梱されていないと
 * 記事が消えた一覧になる（自動投稿は使った題材が見えず、同じ slug を選ぶ）
 * → Vercel の本番で content/blog が無い・記事が0本なら投げる（ISR は前のページを出しつづける。next.config.ts の outputFileTracingIncludes）
 */
export function readLocalPosts(dir: string = POSTS_DIR): BlogPost[] {
  const guard = dir === POSTS_DIR && Boolean(process.env.VERCEL) && process.env.NODE_ENV === 'production'
  if (!fs.existsSync(/* turbopackIgnore: true */ dir)) {
    if (guard) throw new Error(`[blog] content/blog が見つかりません（${dir}）。関数に同梱されていない可能性があります`)
    return []
  }
  const files = fs
    .readdirSync(/* turbopackIgnore: true */ dir)
    .filter((f) => f.endsWith('.md'))
    .sort()
    .reverse()
  if (guard && files.length === 0) {
    throw new Error(`[blog] content/blog に記事がありません（${dir}）。関数に同梱されていない可能性があります`)
  }
  const posts: BlogPost[] = []
  for (const file of files) {
    try {
      const post = parsePostFile(fs.readFileSync(path.join(/* turbopackIgnore: true */ dir, file), 'utf-8'), file)
      if (post) posts.push(post)
    } catch {
      // skip malformed files
    }
  }
  return posts
}

/**
 * Vercel Blob の記事（blog/posts/…/*.md）を記事の形にする。読めない記事は、その1本だけ外して記録に残す（一覧全体は止めない）。
 * read は、ページからは Next.js のキャッシュで包んだもの、Cron からはそのまま
 */
export async function readBlobPosts(
  entries: BlobEntry[],
  read: (e: BlobEntry) => Promise<string | null>,
): Promise<BlogPost[]> {
  const files = entries
    .filter((e) => e.pathname.startsWith(POSTS_PREFIX) && e.pathname.endsWith('.md'))
    .sort((a, b) => b.pathname.localeCompare(a.pathname))
  const texts = await mapLimit(files, 8, read)
  const posts: BlogPost[] = []
  files.forEach((e, k) => {
    const raw = texts[k]
    if (raw === null) return // 一覧と読み出しの間に消された
    try {
      const post = parsePostFile(raw, `${slugFromPath(e.pathname)}.md`)
      if (post) posts.push(post)
      else console.error(`[blog] Blob の記事に題名か slug がありません（${e.pathname}）`)
    } catch (err) {
      console.error(`[blog] Blob の記事を読めませんでした（${e.pathname}）`, err)
    }
  })
  return posts
}

/**
 * content/blog と Blob の記事を合わせる（同じ slug は content/blog を優先）。日付の新しい順。
 * 並べ方はもとの getAllPosts と同じ（ファイル名の逆順に並べてから、日付で並べ直す）
 */
export function mergePosts(local: BlogPost[], blob: BlogPost[]): BlogPost[] {
  const seen = new Set(local.map((p) => p.slug))
  return [...local, ...blob.filter((p) => !seen.has(p.slug))].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  )
}

/**
 * Vercel Blob の記事。Next.js のキャッシュで包む：
 * - 一覧（list）はタグ BLOB_TAG・1時間。Cron が公開したら revalidateTag(BLOB_TAG) ですぐ捨てる（app/api/cron/daily-post）
 * - 本文は pathname と ETag を鍵に持ちつづける（記事は上書きしない。変われば ETag が変わる＝別の鍵）
 */
const cachedBlobList = unstable_cache(
  async (): Promise<BlobEntry[]> => vercelBlobOps().list(POSTS_PREFIX),
  ['marisa-blob-list-v1'],
  { tags: [BLOB_TAG], revalidate: 3600 },
)
const cachedBlobText = unstable_cache(
  async (pathname: string, etag: string): Promise<string | null> => {
    void etag // 鍵にだけ使う
    return vercelBlobOps().read(pathname)
  },
  ['marisa-blob-text-v1'],
)

async function blobPosts(): Promise<BlogPost[]> {
  if (!isBlobConfigured()) return []
  try {
    return await readBlobPosts(await cachedBlobList(), (e) => cachedBlobText(e.pathname, e.etag))
  } catch (e) {
    // Next.js の外（tsx のスクリプト）では unstable_cache が使えない → そのまま読む
    if (String(e).includes('incrementalCache missing')) {
      const ops = vercelBlobOps()
      return readBlobPosts(await ops.list(POSTS_PREFIX), (x) => ops.read(x.pathname))
    }
    // 読めないときは投げる：実行時は ISR が前のページを出しつづけ、ビルド時は公開が止まる（前の本番がそのまま）。
    // 「記事が消えた一覧」を作って配らないため
    console.error('[blog] Vercel Blob の記事を読めませんでした', e)
    throw e
  }
}

/** 全記事（本文つき）。1回の描画の中では1回だけ読む（react の cache） */
const getAllPostsWithContent = cache(async (): Promise<BlogPost[]> =>
  mergePosts(readLocalPosts(), await blobPosts()).filter((p) => !REDIRECTED_SLUGS.has(p.slug) && !hiddenByGuard(p)),
)

/**
 * 文章の決まり（lib/content-guard.ts の error）に合わない記事は出さない（一覧・sitemap・関連記事に出さず、記事の URL は 404）。
 * 自動投稿は公開の前に、保存する形（題名・説明・タグ・本文）で同じ検査を通す（lib/autopost/generate.ts の articleProblems(body, topic)。
 * 2026-12-16 から）ので、ここで止まるのは古い記事か、手で置いた記事だけ。
 * 直すときは、content/blog に同じ slug で直した版を置く（Git の版が Blob の版より優先。README.md「ブログの記事を直す」）
 */
export function failsContentGuard(p: Pick<BlogPost, 'title' | 'description' | 'tags' | 'content'>): boolean {
  return errorsOf(checkText([p.title, p.description, p.tags.join(' '), p.content].join('\n'))).length > 0
}
const warnedHidden = new Set<string>()
function hiddenByGuard(p: BlogPost): boolean {
  if (!failsContentGuard(p)) return false
  if (!warnedHidden.has(p.slug)) {
    warnedHidden.add(p.slug)
    console.warn(`[blog] 文章の決まりに合わないため出さない記事: ${p.slug}`)
  }
  return true
}

/**
 * 転送した記事（data/redirects.json の /blog/〜。重複・固定ページへまとめた記事）は、一覧・sitemap・関連記事に出さない。
 * 自動投稿の「使った題材」の判定（lib/autopost/store.ts）はこれを通らないので、転送した記事の題材が選び直されることは無い
 */
const REDIRECTED_SLUGS = new Set(
  (redirectList as { source: string }[]).filter((r) => r.source.startsWith('/blog/')).map((r) => r.source.slice('/blog/'.length)),
)
export const isRedirectedPost = (slug: string) => REDIRECTED_SLUGS.has(slug)

const toMeta = ({ content, ...meta }: BlogPost): BlogPostMeta => {
  void content
  return meta
}

export async function getAllPosts(): Promise<BlogPostMeta[]> {
  return (await getAllPostsWithContent()).map(toMeta)
}

export async function getAllSlugs(): Promise<string[]> {
  return (await getAllPosts()).map((p) => p.slug)
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  return (await getAllPostsWithContent()).find((p) => p.slug === slug) ?? null
}

export async function getPostsByCategory(category: string): Promise<BlogPostMeta[]> {
  return (await getAllPosts()).filter((p) => p.category === category)
}

export async function getCategories(): Promise<{ slug: string; name: string; count: number }[]> {
  const posts = await getAllPosts()
  const counts: Record<string, number> = {}

  for (const post of posts) {
    if (post.category) {
      counts[post.category] = (counts[post.category] || 0) + 1
    }
  }

  return Object.entries(counts)
    .map(([slug, count]) => ({
      slug,
      name: CATEGORY_NAMES[slug] || slug,
      count,
    }))
    .sort((a, b) => b.count - a.count)
}

export async function getRecentPosts(n = 5, excludeSlug?: string): Promise<BlogPostMeta[]> {
  return (await getAllPosts()).filter((p) => p.slug !== excludeSlug).slice(0, n)
}

/** 関連記事：同じタグの数（2点ずつ）と同じカテゴリ（1点）で並べ、同点は新しい順 */
export async function getRelatedPosts(post: BlogPostMeta, n = 3): Promise<BlogPostMeta[]> {
  const tags = new Set(post.tags)
  return (await getAllPosts())
    .filter((p) => p.slug !== post.slug)
    .map((p, i) => ({ p, i, score: p.tags.filter((t) => tags.has(t)).length * 2 + (p.category === post.category ? 1 : 0) }))
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, n)
    .map(({ p }) => p)
}

/**
 * 記事の本文の先頭の「# 見出し」を外す（ページの見出し h1 に題名があるので、h1 が2つ並んでいた。2026-12-07）。
 * 本文の最初の行が「# 」のときだけ外す（161 本中 134 本が、題名か題名の言い換えを「# 」で始めていた。本文の途中の h1 は無い）
 */
export function bodyWithoutLeadingH1(content: string): string {
  return content.replace(/^\s*#[ \t][^\r\n]*(?:\r?\n)+/, '')
}

/**
 * 'YYYY-MM-DD' → 'YYYY.MM.DD'。文字列のまま並べ替える（日本時間の0時を Date にしてから getDate すると、
 * UTC で動く Vercel では前の日になっていた。2026-12-16 に直した）
 */
export function formatDate(dateStr: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr)
  return m ? `${m[1]}.${m[2]}.${m[3]}` : dateStr
}
