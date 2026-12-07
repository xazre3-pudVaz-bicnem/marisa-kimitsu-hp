import { timingSafeEqual } from 'node:crypto'
import Anthropic from '@anthropic-ai/sdk'
import { revalidatePath, revalidateTag } from 'next/cache'
import { BLOB_TAG, isBlobConfigured, runPath, vercelBlobOps } from '@/lib/autopost/blob'
import { runDailyPost, todayStr, type RunResult } from '@/lib/autopost/generate'
import { BlobStore } from '@/lib/autopost/store'
import { verifyPublishedPage, type PageCheck } from '@/lib/autopost/verify'

/**
 * 毎日1本のブログの自動投稿（Vercel Cron：vercel.json の crons）。**2026-12-07 から本番**
 * （GitHub のアカウントの制限で Actions と Vercel への push の通知が止まったため、Vercel の中で完結させる。依頼者の方針）。
 * 中身はもとの GitHub Actions（scripts/generate-daily-post.ts）と同じ：題材を選ぶ → Claude（claude-sonnet-4-6）で書く → 保存。
 * 保存先が content/blog（Git）から Vercel Blob に変わった（lib/autopost/）。サイトは両方を読む（lib/blog.ts）。
 *
 *   毎日 10:30（日本時間）GET /api/cron/daily-post             … その日の記事が無ければ書く → Vercel Blob に保存 → サイトを描き直す（ISR）
 *   予備 15:30            GET /api/cron/daily-post?slot=backup … その日の記事が無ければ書く。あれば本番のページで公開を確かめる
 *                                                              （出ていなければ描き直しをもう一度指示する）
 *   ?dry=1 … 書くだけ（保存しない。原稿を応答に出す）／?force=1 … その日の記事があっても、もう1本書く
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
 * lib/constants.ts の SITE_URL は使わない（未設定のときの既定 marisa-kimitsu.com は、2026-12-07 時点で名前が引けない）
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
  const slot = url.searchParams.get('slot') === 'backup' ? 'backup' : 'main'
  const dryRun = url.searchParams.get('dry') === '1'

  let result: RunResult
  let check: PageCheck | undefined
  if (!isBlobConfigured()) {
    result = { status: 'failed', reason: 'BLOB_READ_WRITE_TOKEN が設定されていません（Vercel Blob のストアをつなぐ）', model: '', durationMs: 0 }
  } else {
    // 1回の呼び出しは 4 分で打ち切り、SDK の再試行は2回まで（合わせて関数の上限 800 秒に収める）。
    // キーが無ければ runDailyPost が失敗として返す
    const client = process.env.ANTHROPIC_API_KEY ? new Anthropic({ timeout: 240_000, maxRetries: 2 }) : undefined
    result = await runDailyPost({ store: new BlobStore(), dryRun, force: url.searchParams.get('force') === '1', client })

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
  console.log(JSON.stringify({ evt: 'blog.daily', slot, ...result, file: undefined, check }))

  // 原稿は、書くだけの回（dry）だけ応答に出す
  const { file, ...rest } = result
  return Response.json(
    { ok: result.status !== 'failed' && (check?.ok ?? true), slot, ...rest, check, ...(result.status === 'dry-run' ? { file } : {}) },
    { status: result.status === 'failed' ? 500 : 200 },
  )
}
