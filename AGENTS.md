<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## 自動投稿（ブログ・毎日1本）

2026-12-07 から Vercel Cron（`vercel.json` の `crons` → `app/api/cron/daily-post/route.ts`）が記事を書いて Vercel Blob に保存し、
サイトは content/blog と Blob の記事を合わせて読む（`lib/blog.ts`）。GitHub Actions（`.github/workflows/daily-blog.yml`）は定時の実行を外した（入力 `legacy=yes` のときだけ動く）。
- 処理（題材・プロンプト・モデル `claude-sonnet-4-6`・記事の形）は `lib/autopost/generate.ts`。Cron と旧スクリプト（`scripts/generate-daily-post.ts`）で共通
- 題材は尽きない（2026-12-07 夕から）：手の題材 `TOPICS` を先に、使い切ったら自動の題材（Blob の `blog/state/topics-auto.json`）を古い順に。
  補充は毎朝 8:10 の `?slot=topics`（使っていない題材が 30 本未満のときだけ Claude に候補を作らせ、`lib/autopost/topics.ts` の検査に通ったものを足す）。
  検査（禁止の言葉・事実に無い数字・factsUsed・固定ページの検索語・題名の似かた Dice 0.50 など）をゆるめない。足すだけで消さない（鍵 `blog/locks/topics.json`）
  固定ページを足す・消す・題名を変えたら `lib/autopost/site-pages.ts` も直す（その疑問は題材にさせない）。使わせたくない自動の題材は `RETIRED_AUTO_TOPICS` に slug と理由を足す
- 下書きは置かない：検査に通った記事はそのまま公開。通らなければ公開せず、同じ回で別の題材を試す（最大 3 本・持ち時間 600 秒）。失敗はその日の記録にだけ残す
- 記事を並べる所（トップの新着・/blog・カテゴリ・関連記事・sitemap.xml）は必ず `lib/blog.ts` の async の関数を使う（content/blog だけを読まない）
- 公開の URL は `lib/constants.ts` の `SITE_URL`（Vercel の `NEXT_PUBLIC_SITE_URL`＝https://www.momihogushi-marisa.jp）。URL を直書きしない。`/news` は `/blog` へ 308（WordPress は外した）
- 手で動かす：`vercel crons run /api/cron/daily-post`・`vercel crons run "/api/cron/daily-post?slot=topics"`。記録は Blob の `blog/runs/<日付>/`（Vercel → Storage → marisa-kimitsu-hp-blog → Browse）
- 止める：`vercel.json` の `crons` を消して再デプロイ（または Vercel → Settings → Cron Jobs で無効に）。詳しくは README.md の「ブログの自動投稿」
