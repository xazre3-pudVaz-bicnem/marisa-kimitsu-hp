/**
 * もみほぐしMARISA 君津店 — 毎日1記事を自動生成して content/blog/ に保存するスクリプト。
 *
 * 【2026-12-07 から本番では使っていない】毎日の自動投稿は Vercel Cron（vercel.json の crons → app/api/cron/daily-post）に移した。
 *   記事は Vercel Blob に保存し、サイトは content/blog と合わせて読む（lib/blog.ts）。処理の中身（題材・プロンプト・モデル・記事の形）は
 *   lib/autopost/generate.ts に移し、Vercel Cron とこのスクリプトで共通にしてある。
 * このスクリプトは、手で動かす GitHub Actions（.github/workflows/daily-blog.yml の legacy）用に残してある：content/blog に書くだけ
 *   （Vercel Blob の記事は見えないので、Vercel Cron を止めたときだけ使う）。
 *
 * 実行方法:
 *   ANTHROPIC_API_KEY=xxx npx tsx scripts/generate-daily-post.ts
 */

import { runDailyPost } from '../lib/autopost/generate'
import { FileStore } from '../lib/autopost/store'

async function main() {
  const result = await runDailyPost({ store: new FileStore() })
  if (result.status === 'failed') {
    console.error('エラー:', result.reason)
    process.exit(1)
  }
}

main().catch((err) => {
  console.error('エラー:', err)
  process.exit(1)
})
