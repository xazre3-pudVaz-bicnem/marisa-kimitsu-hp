<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## 自動投稿（ブログ・毎日1本）

2026-12-07 から Vercel Cron（`vercel.json` の `crons` → `app/api/cron/daily-post/route.ts`）が記事を書いて Vercel Blob に保存し、
サイトは content/blog と Blob の記事を合わせて読む（`lib/blog.ts`）。GitHub Actions（`.github/workflows/daily-blog.yml`）は定時の実行を外した（入力 `legacy=yes` のときだけ動く）。
- 処理（題材・プロンプト・記事の形）は `lib/autopost/generate.ts`。Cron と旧スクリプト（`scripts/generate-daily-post.ts`）で共通
- モデル（2026-12-07 夜から。依頼者の指示「他にも費用が無駄にかさんでるサイトは安く抑えれるようにして　なるべくクオリティを落とさずに」）：記事 `claude-sonnet-5-5`（考えずに書く `thinking: between_tools`・effort high・
  max_tokens 16000・ストリーミングなし。プロンプトは前のまま）、題材の候補 `claude-haiku-5-5`（adaptive thinking・effort high・max_tokens 64000・ストリーミング。
  max_tokens で切れたら 8 件で1回だけ頼み直す）。呼び出しは必ず `lib/autopost/claude.ts` を通す（stop_reason は end_turn だけが完成・max_tokens／refusal は失敗・
  text のブロックだけを読む・持ち時間で打ち切る）。temperature・top_p・top_k・budget_tokens・prefill は送らない。Haiku 5.5 に fallbacks を送らない。
  安全網：新しいモデルが 400 invalid_request_error／404 not_found_error なら、その手順だけ前の `claude-sonnet-4-6`・前の形で1回やり直し、記録に `modelFallback`。
  費用の目安（記事1本 約 $0.035〜0.04・題材の補充 1 回 約 $0.016＝実測）は README.md の「モデルと費用」。
  題材の補充のあとは足された題名を読み、固定ページの中の FAQ（/first・/faq・/guide/…）と同じ疑問や季節が合わないものは `RETIRED_AUTO_TOPICS` へ
- 題材は尽きない（2026-12-07 夕から）：手の題材 `TOPICS` を先に、次に 90 日の計画 `PLAN_TOPICS`（`lib/autopost/plan.ts`・2026-12-17〜2027-03-16・notBefore の日から順に。2026-12-16 から）、
  使い切ったら・計画の無い日は自動の題材（Blob の `blog/state/topics-auto.json`）を古い順に。どれも、転送した記事の slug・既にある記事と題名が似すぎる題材は選ばない
  補充は毎朝 8:10 の `?slot=topics`（使っていない題材が 30 本未満のときだけ Claude に候補を作らせ、`lib/autopost/topics.ts` の検査に通ったものを足す）。
  検査（禁止の言葉・事実に無い数字・factsUsed・固定ページの検索語・題名の似かた Dice 0.50 など）をゆるめない。足すだけで消さない（鍵 `blog/locks/topics.json`）
  固定ページを足す・消す・題名やよくある質問を変えたら `npx tsx scripts/gen-site-pages.tsx` で `lib/autopost/site-pages.ts`（SITE_PAGES・SITE_FAQS）を作り直す（その疑問は題材にさせない。
  古いままだと `npm test` が止める）。使わせたくない自動の題材は `RETIRED_AUTO_TOPICS` に slug と理由を足す。
  計画に題材を足すときは `plan.test.ts` に通し、固定ページの FAQ と同じ疑問でないかを人が確かめる（題名の似かたでは言い換えを拾えない）。
  固定ページにまとめた元の題材（`lib/autopost/consolidated.ts`）と転送した slug は、題材にしない。Dice のしきい値は `lib/autopost/similarity.ts` の `DICE_THRESHOLD`（0.50）だけで決める
- 下書きは置かない：検査に通った記事はそのまま公開。通らなければ公開せず、同じ回で別の題材を試す（最大 3 本・持ち時間 600 秒）。失敗はその日の記録にだけ残す。
  検査は文章の決まり（`lib/content-guard.ts`）＋料金表に無い金額＋店と違う営業時間（`wrongHours`）＋電話番号・URL・リンクを、保存する形（題名・説明・タグ・本文）で。
  だめなら1回だけ直させる（`articleProblems(body, topic)`）。今日と前の 3 日に失敗した題材は、いちばん先に試さない（`failedTopicsRecent`）
- 記事を直す・止める：content/blog に同じ slug の版を置く（Git の版が Blob の版より優先）。決まりに合わない記事は一覧にも URL にも出ない（`lib/blog.ts` の hiddenByGuard）。
  固定ページへまとめた記事は `data/redirects.json` で 308
- 記事を並べる所（トップの新着・/blog・カテゴリ・関連記事・sitemap.xml）は必ず `lib/blog.ts` の async の関数を使う（content/blog だけを読まない）
- 公開の URL は `lib/constants.ts` の `SITE_URL`（Vercel の `NEXT_PUBLIC_SITE_URL`＝https://www.momihogushi-marisa.jp）。URL を直書きしない。`/news` は `/blog` へ 308（WordPress は外した）
- 手で動かす：`vercel crons run /api/cron/daily-post`・`vercel crons run "/api/cron/daily-post?slot=topics"`。記録は Blob の `blog/runs/<日付>/`（Vercel → Storage → marisa-kimitsu-hp-blog → Browse）
- 季節（第4回）：季節の語を持つ題材（梅雨・夏・冬 など）は、その季節の 14 日前から選ばれ、補充の数にも入る。季節の外の題材は使わないことにはしない（`lib/autopost/season-guard.ts`。詳しくは README.md）。
- 止める：`vercel.json` の `crons` を消して再デプロイ（または Vercel → Settings → Cron Jobs で無効に）。詳しくは README.md の「ブログの自動投稿」

## サイトの守り（2026-12-16 から。詳しくは docs/seo-plan.md・docs/content-rules.md）

- 店の事実（料金・時間・電話・住所・営業時間とその表示の文・定休日・駐車場・スタッフと経験年数・資格）は `data/menu.ts`・`lib/constants.ts`・`data/staff.ts` にだけ書く。控えは `data/facts-lock.ts`。
  `npm run build` の最初に `check:facts` が控えと比べ、違えばビルドが止まる。AI が料金・時間・資格を変えない（人が公式の予約ページとホットペッパーで確かめてから両方を直す）
- 文章の決まり：「マッサージ」「整体」・症状の名前・効果や体のしくみの言葉・最上級を、題名・見出し・説明・キーワードに使わない。作った口コミ・資格・経歴・実績を載せない。
  `npm run check:content`（禁止の言葉・料金表に無い金額・店と違う営業時間）が error 0 であること
- 直したら：`npx tsc --noEmit`・`npm test`・`npm run check:content`・`npm run check:facts`・`npm run build`
- 検索語の受け持ち：各ページの `metadata.keywords` の1つ目が主な検索語。ページの間で重ねない（docs/seo-plan.md 4 章の表）。固定ページの一覧は `data/site-routes.ts`（sitemap.xml の元）
- ページを消す・まとめるときは `data/redirects.json` に転送を足す（next.config.ts が読む・308）。消したページ・転送の元へのリンクは `npm test` が止める。記事の関連リンクは `lib/pillar-links.ts`
- 予約のボタン：公式WEB予約を先に。鍼灸・美容鍼（/menu/acupuncture・/menu/beauty-acupuncture）にはホットペッパーを出さない（`lib/booking-routes.ts`。スマホ下のバー・ヘッダーのメニュー・フッターが使う）。
  `LINE_URL` が空のあいだ LINE のボタンを出さない。空き状況は外の予約システムでしか分からないので、「残り○枠」などを作らない
- 計測（GA4）：`instrumentation-client.ts`・`lib/analytics.ts`。リンクの種類と場所だけを送り、お客様の情報は送らない。押した数を予約の数として扱わない
- フォント：日本語は端末の字体（`app/globals.css` の `--font-sans`）。Noto Sans JP を戻すとスマホの表示が数秒遅くなる（`app/layout.tsx` の注記）
