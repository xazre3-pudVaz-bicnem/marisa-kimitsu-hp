/**
 * もみほぐしMARISA 君津店 — 毎日1記事を自動生成して content/blog/ に保存するスクリプト。
 *
 * 【2026-12-07 から本番では使っていない】毎日の自動投稿は Vercel Cron（vercel.json の crons → app/api/cron/daily-post）に移した。
 *   記事は Vercel Blob に保存し、サイトは content/blog と合わせて読む（lib/blog.ts）。処理の中身（題材・プロンプト・モデル・記事の形）は
 *   lib/autopost/generate.ts に移し、Vercel Cron とこのスクリプトで共通にしてある。
 * このスクリプトは、手で動かす GitHub Actions（.github/workflows/daily-blog.yml の legacy）用に残してある：content/blog に書くだけ
 *   （Vercel Blob の記事は見えないので、Vercel Cron を止めたときだけ使う）。
 * 手の題材を使い切ったあとの自動の題材（lib/autopost/topics.ts）は、BLOB_READ_WRITE_TOKEN があれば本番と同じ Blob の一覧を、
 *   無ければその回だけメモリーの中で作って使う（作った題材は記事の題名・slug として content/blog に残るので、次の回も重ならない）。
 *
 * 実行方法:
 *   ANTHROPIC_API_KEY=xxx npx tsx scripts/generate-daily-post.ts
 */

import { isBlobConfigured, memoryBlobOps, vercelBlobOps } from '../lib/autopost/blob'
import { runDailyPost } from '../lib/autopost/generate'
import { FileStore } from '../lib/autopost/store'
import { AutoTopicStore } from '../lib/autopost/topics'

async function main() {
  const topics = new AutoTopicStore(isBlobConfigured() ? vercelBlobOps() : memoryBlobOps(), { record: isBlobConfigured() })
  const result = await runDailyPost({ store: new FileStore(), topics })
  if (result.status === 'failed') {
    console.error('エラー:', result.reason)
    process.exit(1)
  }
}

main().catch((err) => {
  console.error('エラー:', err)
  process.exit(1)
})
