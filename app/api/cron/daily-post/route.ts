import { timingSafeEqual } from 'node:crypto'
import Anthropic from '@anthropic-ai/sdk'
import { revalidatePath, revalidateTag } from 'next/cache'
import { BLOB_TAG, isBlobConfigured, runPath, vercelBlobOps } from '@/lib/autopost/blob'
import { runDailyPost, todayStr, type RunResult } from '@/lib/autopost/generate'
import { BlobStore } from '@/lib/autopost/store'
import { AutoTopicStore, TOPIC_MODEL, TOPIC_RUN_BUDGET_MS, failedTopicsRecent, failedTopicsToday, recordTopicsRun } from '@/lib/autopost/topics'
import { verifyPublishedPage, type PageCheck } from '@/lib/autopost/verify'

/**
 * 毎日1本のブログの自動投稿（Vercel Cron：vercel.json の crons）。**2026-12-07 から本番**
 * （GitHub のアカウントの制限で Actions と Vercel への push の通知が止まったため、Vercel の中で完結させる。依頼者の方針）。
 * 中身はもとの GitHub Actions（scripts/generate-daily-post.ts）と同じ：題材を選ぶ → Claude で書く → 保存。
 * モデル（2026-12-07 夜から。依頼者の指示「他にも費用が無駄にかさんでるサイトは安く抑えれるようにして　なるべくクオリティを落とさずに」）：記事は claude-sonnet-5-5（前は claude-sonnet-4-6）、
 * 題材の候補は claude-haiku-5-5（前は claude-sonnet-4-6）。呼び出しは lib/autopost/claude.ts を通す（新しいモデルが 400／404 で断ったら、
 * その手順だけ前のモデル・前の形で1回やり直し、記録に modelFallback を残す）。
 * 保存先が content/blog（Git）から Vercel Blob に変わった（lib/autopost/）。サイトは両方を読む（lib/blog.ts）。
 *
 *   毎日 10:30（日本時間）GET /api/cron/daily-post             … その日の記事が無ければ書く → Vercel Blob に保存 → サイトを描き直す（ISR）
 *   予備 15:30            GET /api/cron/daily-post?slot=backup … その日の記事が無ければ書く。あれば本番のページで公開を確かめる
 *                                                              （出ていなければ描き直しをもう一度指示する）
 *   題材      8:10            GET /api/cron/daily-post?slot=topics … 使っていない題材が 30 本より少なければ、Claude に題材を作らせて足す
 *                                                              （lib/autopost/topics.ts。API は 2 回まで。30 本以上なら API を呼ばずに見送り）
 *   ?dry=1 … 書くだけ（保存しない。原稿を応答に出す）／?force=1 … その日の記事があっても、もう1本書く
 * 2026-12-07 夕から：書けなかった題材は公開せず、同じ回の中で別の題材を試す（最大 3 本）。その日に失敗した題材は予備の回でも選ばない。
 * 手の題材（32 本）を使い切ったので、自動の題材（Blob の blog/state/topics-auto.json）を古い順に使う。無ければその場で1回だけ補充する
 *
 * 認証：Authorization: Bearer CRON_SECRET（Vercel Cron が自動で付ける）。手で動かすとき：`vercel crons run /api/cron/daily-post`
 * Cron は転送を追わない・失敗しても再試行しない → 予備の回。関数の上限：チームは Pro（Fluid compute）＝ 800 秒。
 * 毎回の結果は Vercel Blob の blog/runs/<日付>/<時刻>-<回>-<結果>-<題材>.json に残す。ログは Vercel の Logs で "blog.daily" を検索。
 */
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 800

function authorized(req: Request): boolean {
  const secret = process.env.CRON_SECRET
  if (!secret) return false
  const got = Buffer.from(req.headers.get('authorization') ?? '')
  const want = Buffer.from(`Bearer ${secret}`)
  return got.length === want.length && timingSafeEqual(got, want)
}

/**
 * 公開のサイトの URL（公開の確認に使う）。
 * Vercel Cron はデプロイの URL（xxx-….vercel.app）を呼ぶ。そこはチームの保護でログインの画面に転送されるので、
 * 本番のドメイン（NEXT_PUBLIC_SITE_URL、未設定ならプロジェクトの本番ドメイン）へ行く。
 * （2026-12-07 夕から NEXT_PUBLIC_SITE_URL＝https://www.momihogushi-marisa.jp。lib/constants.ts の SITE_URL と同じ）
 */
function publicOrigin(url: URL): string {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (fromEnv) return fromEnv.replace(/\/+$/, '')
  const prod = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim()
  return prod ? `https://${prod}` : url.origin
}

/**
 * サイトを描き直す（応答を返したあとに効く）。記事の一覧のキャッシュ（BLOB_TAG）と、全ページ。
 * 「/」の layout のタグでトップ・ブログの一覧・記事・カテゴリがまとめて描き直される。
 * sitemap.xml（app/sitemap.ts）は毎回返す作りで、中身のキャッシュを BLOB_TAG で捨てる（revalidatePath は Vercel では効かないが害もない）
 */
function refreshSite() {
  revalidateTag(BLOB_TAG, { expire: 0 })
  revalidatePath('/', 'layout')
  revalidatePath('/sitemap.xml', 'layout')
  revalidatePath('/sitemap.xml')
}

/** 実行の記録を Blob に残す（失敗しても本体は止めない） */
async function recordRun(slot: string, result: RunResult, check?: PageCheck) {
  if (!isBlobConfigured() || result.status === 'dry-run') return
  const now = new Date()
  const time = new Date(now.getTime() + 9 * 3600 * 1000).toISOString().slice(11, 19).replaceAll(':', '')
  const { file, ...rest } = result
  void file
  const body = { at: now.toISOString(), slot, ...rest, check }
  await vercelBlobOps()
    .create(runPath(todayStr(), time, slot, result.status, result.topicId), JSON.stringify(body, null, 2), 'application/json')
    .catch((e) => console.warn('[blog] 実行の記録を残せませんでした', e))
}

export async function GET(req: Request) {
  if (!authorized(req)) return Response.json({ ok: false, error: 'unauthorized' }, { status: 401 })
  const url = new URL(req.url)
  const slotParam = url.searchParams.get('slot')
  const slot = slotParam === 'backup' ? 'backup' : slotParam === 'topics' ? 'topics' : 'main'
  const dryRun = url.searchParams.get('dry') === '1'
  // 1回の呼び出しは 4 分で打ち切り、SDK の再試行は2回まで（合わせて関数の上限 800 秒に収める）。
  // この 4 分は応答の頭までしか効かない（題材のストリーミングの本文には効かない）→ 実行の持ち時間の残りでも打ち切る（lib/autopost/claude.ts）。
  // キーが無ければ runDailyPost が失敗として返す。題材を作るのも、記事を書くのと同じ client
  const client = process.env.ANTHROPIC_API_KEY ? new Anthropic({ timeout: 240_000, maxRetries: 2 }) : undefined

  if (slot === 'topics') return topicsSlot(client)

  let result: RunResult
  let check: PageCheck | undefined
  if (!isBlobConfigured()) {
    result = { status: 'failed', reason: 'BLOB_READ_WRITE_TOKEN が設定されていません（Vercel Blob のストアをつなぐ）', model: '', durationMs: 0 }
  } else {
    const ops = vercelBlobOps()
    // 今日と前の 3 日に失敗した題材は選ばない（同じ題材を毎日いちばん先に試し続けないため。読めなければ空のまま進める）
    const avoidTopics = await failedTopicsRecent(ops, todayStr()).catch(() => [])
    result = await runDailyPost({
      store: new BlobStore(),
      topics: new AutoTopicStore(ops, { client }),
      avoidTopics,
      dryRun,
      force: url.searchParams.get('force') === '1',
      client,
    })

    if (result.status === 'published') {
      refreshSite()
    } else if (result.status === 'skipped' && !dryRun) {
      // その日の記事がある回：本番のページで公開を確かめる。出ていなければ、描き直しをもう一度指示して記録に残す
      const today = await new BlobStore().todaysPost(todayStr()).catch(() => null)
      if (today?.title) {
        check = await verifyPublishedPage(publicOrigin(url), today.slug, today.title)
        if (!check.ok) refreshSite()
      }
    }
  }
  await recordRun(slot, result, check)
  // ログと応答には、失敗した試みの原稿を出さない（原稿は Blob の実行の記録にだけ残る）
  const attempts = result.attempts?.map(({ article, ...a }) => ({ ...a, hasArticle: Boolean(article) }))
  console.log(JSON.stringify({ evt: 'blog.daily', slot, ...result, file: undefined, attempts, check }))

  // 原稿は、書くだけの回（dry）だけ応答に出す
  const { file, ...rest } = result
  rest.attempts = attempts
  return Response.json(
    { ok: result.status !== 'failed' && (check?.ok ?? true), slot, ...rest, check, ...(result.status === 'dry-run' ? { file } : {}) },
    { status: result.status === 'failed' ? 500 : 200 },
  )
}

/**
 * 題材の補充（Cron：毎朝 8:10・/api/cron/daily-post?slot=topics）。使っていない題材が 30 本より少なければ補充する
 * （API は 2 回まで。応答が max_tokens で切れた回は半分の件数で1回だけ頼み直す）。持ち時間は 600 秒（TOPIC_RUN_BUDGET_MS）。
 * 記録は Blob の blog/runs/<日付>/<時刻>-topics-<added|skipped|failed>.json（lib/autopost/topics.ts が書く）
 */
async function topicsSlot(client: Anthropic | undefined) {
  if (!isBlobConfigured()) {
    return Response.json({ ok: false, slot: 'topics', status: 'failed', reason: 'BLOB_READ_WRITE_TOKEN が設定されていません' }, { status: 500 })
  }
  if (!client) {
    return Response.json({ ok: false, slot: 'topics', status: 'failed', reason: 'ANTHROPIC_API_KEY が設定されていません' }, { status: 500 })
  }
  const t0 = Date.now()
  const ops = vercelBlobOps()
  try {
    const posts = await new BlobStore(ops).listExistingPosts()
    const avoid = await failedTopicsToday(ops, todayStr()).catch(() => [])
    const outcome = await new AutoTopicStore(ops, { client }).ensure({ posts, avoid, trigger: 'cron', timeoutMs: TOPIC_RUN_BUDGET_MS - (Date.now() - t0) })
    console.log(JSON.stringify({ evt: 'blog.topics', ...outcome, ms: Date.now() - t0 }))
    return Response.json({ ok: outcome.status !== 'failed', slot: 'topics', ...outcome }, { status: outcome.status === 'failed' ? 500 : 200 })
  } catch (err) {
    // 記事の一覧が読めないなど（ensure の中の失敗は ensure が記録する）
    const reason = (err instanceof Error ? err.message : String(err)).slice(0, 500)
    console.error(JSON.stringify({ evt: 'blog.topics', status: 'failed', reason }))
    await recordTopicsRun(ops, 'failed', { trigger: 'cron', status: 'failed', reason, model: TOPIC_MODEL, seconds: (Date.now() - t0) / 1000 })
    return Response.json({ ok: false, slot: 'topics', status: 'failed', reason }, { status: 500 })
  }
}
