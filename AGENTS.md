<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## 自動投稿（ブログ・毎日1本）

2026-12-07 から Vercel Cron（`vercel.json` の `crons` → `app/api/cron/daily-post/route.ts`）が記事を書いて Vercel Blob に保存し、
サイトは content/blog と Blob の記事を合わせて読む（`lib/blog.ts`）。GitHub Actions（`.github/workflows/daily-blog.yml`）は定時の実行を外した（入力 `legacy=yes` のときだけ動く）。
- 処理（題材・プロンプト・モデル `claude-sonnet-4-6`・記事の形）は `lib/autopost/generate.ts`。Cron と旧スクリプト（`scripts/generate-daily-post.ts`）で共通
- 記事を並べる所（トップの新着・/blog・カテゴリ・関連記事・sitemap.xml）は必ず `lib/blog.ts` の async の関数を使う（content/blog だけを読まない）
- 手で動かす：`vercel crons run /api/cron/daily-post`。記録は Blob の `blog/runs/<日付>/`（Vercel → Storage → marisa-kimitsu-hp-blog → Browse）
- 止める：`vercel.json` の `crons` を消して再デプロイ（または Vercel → Settings → Cron Jobs で無効に）。詳しくは README.md の「ブログの自動投稿」
