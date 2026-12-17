# もみほぐし・MARISA 君津店 公式サイト

千葉県君津市のもみほぐし・リラクゼーションサロン「MARISA 君津店」の公式ホームページ。

- **主な検索語**: 君津 もみほぐし / 君津 リラクゼーション / 君津 ドライヘッドスパ / 君津 足つぼ / 君津 鍼灸・美容鍼（ページごとの対応は docs/seo-plan.md）。
  「マッサージ」「整体」は検索語・題名・見出し・説明文に使わない（国家資格の業務の名前・別の施術のため。違いを説明する文だけは可。docs/content-rules.md）
- **文章の決まり**: docs/content-rules.md（法令・ガイドライン・店の事実の置き場所）。**計画と運用**: docs/seo-plan.md
- **フレームワーク**: Next.js 16 (App Router) + TypeScript + Tailwind CSS v4
- **ブログ**: content/blog（Git）＋ Vercel Blob（毎日の自動投稿。下の「ブログの自動投稿」）
- **公開の URL**: https://www.momihogushi-marisa.jp（`momihogushi-marisa.jp` は www へ転送）
- **デプロイ**: Vercel

---

## 1. 初回セットアップ手順

```bash
# リポジトリをクローン（または ZIP 展開後、フォルダに移動）
git clone https://github.com/YOUR_USER/marisa.git
cd marisa

# 依存パッケージをインストール
npm install

# 環境変数ファイルを作成
cp .env.local.example .env.local
# .env.local を開いて各変数を実際の値に更新してください（後述）
```

---

## 2. ローカル起動方法

```bash
# 開発サーバーを起動
npm run dev
```

ブラウザで **http://localhost:3000** を開くとサイトが確認できます。

```bash
# 本番ビルドの確認（デプロイ前チェック用）
npm run build
npm run start
```

> **スマートフォン表示の確認**: Chrome の DevTools → デバイスアイコンでモバイルビューに切り替えてください。

---

## 3. `.env.local` に入れる項目

`.env.local.example` をコピーして `.env.local` を作成し、以下を設定してください。

```env
# 公開サイトURL（末尾スラッシュなし）
# OGP・canonical・sitemap.xml・robots.txt・構造化データに使用。未設定でも lib/constants.ts の既定（本番のドメイン）になる。
NEXT_PUBLIC_SITE_URL=https://www.momihogushi-marisa.jp

# Google Analytics 4 測定ID（省略可）
# GA4 プロパティ作成後に追加する。
# NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
```

| 変数名 | 必須 | 説明 |
|--------|------|------|
| `NEXT_PUBLIC_SITE_URL` | 推奨 | 本番ドメイン（OGP・サイトマップ等に使用）。Vercel の Production は 2026-12-07 に `https://www.momihogushi-marisa.jp` を設定済み。変えたら再デプロイ（ビルドで埋め込まれる） |
| `NEXT_PUBLIC_GA_ID` | 任意 | Google Analytics 4 の測定ID。入れるまで計測のコードは何も送らない（下の「計測」） |
| `NEXT_PUBLIC_LINE_URL` | 任意 | 公式 LINE の友だち追加の URL。入れるまで LINE のボタンはどこにも出ない（LINE の予約は無い） |

> **ローカル開発時**: `NEXT_PUBLIC_SITE_URL=http://localhost:3000` に変更するとOGPプレビューが正しく動作します。

---

## 4. お知らせ（/news）と WordPress について（2026-12-07 に外した）

もとは `/news`（お知らせ）と sitemap.xml の一部が WordPress（`wp.marisa-kimitsu.com`）を読んでいたが、
そのドメインは名前が引けず（2026-12 時点）、`/news` はいつも空のページだった。
→ WordPress の読み込み（`lib/wordpress.ts`・`app/news/page.tsx`）を外し、`/news` は `/blog` へ 308 で転送する（`next.config.ts` の `redirects`）。
ナビ・フッターに `/news` へのリンクは無い。お知らせを載せたくなったら、ブログの記事（content/blog）として書けば
トップの新着・`/blog`・sitemap.xml に出る。

---

## ブログの自動投稿（毎日1本・Vercel Cron。2026-12-07 から）

`/blog` の記事は **content/blog（Git）と Vercel Blob の両方**から読みます（`lib/blog.ts`。同じ slug は content/blog を優先）。

- **しくみ**：Vercel Cron（`vercel.json` の `crons`）が毎日 10:30（日本時間）に `/api/cron/daily-post` を呼ぶ
  → 題材を選ぶ → Claude（`claude-sonnet-5-5`。2026-12-07 夜までは `claude-sonnet-4-6`）で書く → Vercel Blob（非公開のストア `marisa-kimitsu-hp-blog`）の
  `blog/posts/<日付>/<slug>.md` に保存 → トップ・ブログ・カテゴリ・sitemap.xml を描き直す（ISR。GitHub への push も再デプロイも要らない）。
  予備の回は 15:30（`/api/cron/daily-post?slot=backup`）。その日の記事が無ければ書き、あれば本番のページに出ているかを確かめる。
- **題材（人が足さなくても尽きない。2026-12-07 夕から）**：
  - 選ぶ順（2026-12-16 から）：①手で選んだ題材（`lib/autopost/generate.ts` の `TOPICS`。いまは content/blog の 4 本＝使用済み）→
    ②**90 日の計画**（`lib/autopost/plan.ts` の `PLAN_TOPICS`・50 本。2026-12-17〜2027-03-16。`notBefore` の日から上から順に。
    書けなかった題材は次の日に先に使う）→ ③自動で作った題材（Blob の `blog/state/topics-auto.json`）を**古い順**に。
    どれも、転送している記事の slug（`data/redirects.json`。書いても表示されない）と、既にある記事の題名に似すぎる題材（Dice 0.50 以上）は選ばない。
    もとの手の題材 28 本は固定ページにまとめて記事を転送した（`lib/autopost/consolidated.ts`。新しい題材との重なりの確かめにだけ使う）。
    （もとは使い切ったあと手の題材をランダムに選び直して日付を付けていた → 同じ題名の記事が最大 10 本並んだので、やめた）
  - 題材の補充：毎朝 8:10 の Cron（`/api/cron/daily-post?slot=topics`）。使っていない題材が **30 本より少なければ**、
    Claude Haiku 5.5（`claude-haiku-5-5`。2026-12-07 夜までは記事と同じ `claude-sonnet-4-6`）に候補を 16 件出させ（API は 2 回まで）、機械の検査に通ったものだけを足す。
    30 本以上なら API を呼ばずに見送る。記事の回で題材が1本も無ければ、その場で1回だけ補充してから書く。処理は `lib/autopost/topics.ts`。
  - 検査（落ちた候補は理由つきで記録に残す）：形（題名・slug・カテゴリ・キーワード・factsUsed・searchIntent）／slug が既にある記事・題材と重ならない／
    カテゴリがサイトのもの／禁止の言葉（「治る」「改善」「治療」「No.1」「最安」・料金・キャンペーン・日付、「人気」「増えて」などの傾向の主張）／事実に無い数字／
    factsUsed が事実（店名・地域・業種・営業時間・アクセス・当日予約OK）の id か、事実の文・手の題材からそのまま抜き出した語句／
    主キーワードがトップ・地域・症状・メニューのページの語（「君津 肩こり」など）でなく、地域・シーン・ガイドのページの語（君津以外の地域名・当日・駐車・料金・〜分・女性 など）も含まない／
    題名がほかの題名（手の題材・計画の題材・まとめた題材・自動の題材・記事・固定ページ）と似すぎない（文字の 2-gram の Dice 係数。
    しきい値は `lib/autopost/similarity.ts` の `DICE_THRESHOLD` = 0.50。もとは手の題材どうしの最大（実測 0.549）から計算していた値で、
    手の題材を 4 本にしたあとも同じ値に固定した。ゆるめない）／題名・キーワード・検索意図が文章の決まり（`lib/content-guard.ts`）に合う。
  - 固定ページの一覧 `lib/autopost/site-pages.ts`（2026-12-16 から 46 ページ・各ページの metadata の title から店名を除いたもの）を候補づくりに渡し、
    そのページが答えている疑問（ヘッドケアとは・通う頻度・駐車場・当日予約 など）は題材にさせない。
    同じファイルの `SITE_FAQS`（各ページの中のよくある質問・約 190 問）もプロンプトに渡す（言い換えの重なりは題名の似かたでは拾えないため）。
    **ページを足す・消す・題名やよくある質問を変えたら、`npx tsx scripts/gen-site-pages.tsx` で作り直す**（`npm test` が固定ページ・FAQ との食い違いを止める）。
  - 足すだけで消さない。書き込みは鍵 `blog/locks/topics.json` を持っている間だけ（15 分より古い鍵は引き継ぐ。どの結果でも消す）。
  - 計画の題材を使う日は自動の題材を使わないので、補充する題材の「記事になりそうな期間」（季節の確かめに使う）は、計画の残りを入れて数える
    （`windowFor(未使用の数, { today, used })`。2026-12-16 レビュー：未使用 30 本なら、計画のあいだは約 77 日あとから）。
  - 記事を書く回は、今日と前の 3 日に失敗した題材をいちばん先に試さない（`failedTopicsRecent`。書けない計画の題材を毎日試し続けないため）。
  - 季節の確かめ（2026-12-07 夜の第4回。`lib/autopost/season-guard.ts`・試験は `lib/autopost/__tests__/`）：題名と検索語から季節の語（梅雨・夏・冬・大掃除 など。春夏秋冬雪桜の一字は熟語の中なら数えない）を読み、
    ①選ぶとき：季節が合わない題材はその日は選ばない（使わないことにも失敗にもしない。季節の 14 日前から選べ、古い順の位置はそのまま。実行の記録に `seasonDeferred` と先頭 5 件の題名）／
    ②補充の数え：使っていない題材は「今日選べるもの」だけ数える／③題材のプロンプト：季節の一文を入れ、全部の季節を並べた例は消した／
    ④候補の検査：記事になりそうな期間（今日選べる未使用の数の日数あと〜45 日あと）の月に合わない候補は「季節が合わない（…）」で落とす。
    地名・店名を季節と読んでしまうときは `season-guard.ts` の `NEUTRAL_WORDS` に足す。試験：`npx tsx --test lib/autopost/__tests__/*.test.ts`
  - 題材を増やしたい・入れ替えたいとき：`TOPICS`（手の題材）に足せば、そちらが先に使われる。自動の題材の1件を使わせたくないときは、
    `lib/autopost/topics.ts` の `RETIRED_AUTO_TOPICS` に slug と理由を足す（選ばない・数えない。ファイルの行は残すので、同じ slug・似た題名は二度と足されない）。
    2026-12-07 夕の1回目の補充（31 件）は人が読み、固定ページ・手の題材・同じ回のほかの題材と同じ疑問の 15 件をここで外した。
    2回目は factsUsed に題材の slug・ページの URL を書いた候補が 31 件落ちた（多くは元にしたページと同じ疑問）→ プロンプトで書き方を明示（1 件は外した）。
    3回目は 16 件が通り、地域・当日予約・時間の選び方などのページと同じ疑問の 6 件を外した（主キーワードの語の検査も足した）。
    4回目（2026-12-07 夜・Haiku 5.5 の1回目）は 16 件すべてが検査を通ったが、/first・/faq・/guide/after-care の中の質問
    （服装・持ち物、施術中の会話、眠ってしまっても大丈夫か、施術後の入浴・過ごし方）と同じ疑問の 5 件と、季節が合わない 2 件（梅雨・夏。古い順では 1 月に使う）を外した。
    ページの中の FAQ は題名の検査では見えないので、**補充のあとは足された題名を人が読む**のがよい。
- **公開の決まり（下書きは置かない。2026-12-07 夕から。依頼者の指示「下書きせずにそのまま反映させて」）**：検査（API の応答が途中で切れていない・本文 1,000 文字以上・
  2026-12-16 から**公開前の検査** `articleProblems`：文章の決まり（「マッサージ」・症状の名前・効果の言葉など）／料金表に無い金額／店と違う営業時間・電話番号／
  外のサイトや無いページへのリンク）に通った記事はそのまま公開。公開前の検査に落ちたら、同じモデルに**1回だけ直させ**、直しても落ちれば公開しない。
  通らなかった記事は公開も下書きもせず、同じ回の中で別の題材を試す（**最大 3 本**。次の題材は「経過＋1.3×いちばん長かった試み＋60 秒」が
  持ち時間 600 秒に収まるときだけ）。失敗した原稿と理由は実行の記録にだけ残る。その日に失敗した題材は、予備の回でも選ばない。
- **中身**：もとの GitHub Actions（`scripts/generate-daily-post.ts`）と同じプロンプト・記事の形（モデルは下の「モデルと費用」）。
  処理は `lib/autopost/generate.ts`、保存先は `lib/autopost/store.ts`（Vercel Blob）、Blob の操作は `lib/autopost/blob.ts`。
- **モデルと費用（2026-12-07 夜から。依頼者の指示「他にも費用が無駄にかさんでるサイトは安く抑えれるようにして　なるべくクオリティを落とさずに」）**：
  - 記事：`claude-sonnet-5-5`（同じ Sonnet の新しい版。料金は入力 $3→$2・出力 $15→$10 / 100 万トークン）。Sonnet 4.6 のときと同じく**考えずに書く**
    （`thinking: {type: "between_tools"}`。Sonnet 5.5 では `disabled` が使えない）・effort `high`（4.6 の既定と同じ）・max_tokens 16000（前は 4096。
    新しいモデルは同じ文が約 3 割多いトークンになる）・ストリーミングなし。**プロンプトは1字も変えていない**。
  - 題材の候補：`claude-haiku-5-5`（入力 $0.10・出力 $0.50 / 100 万トークン）。考えてから答える（adaptive thinking・effort `high`）・max_tokens 64000・
    ストリーミング。プロンプト・検査・件数（16 件・API は 2 回まで）は同じ。応答が max_tokens で切れたら、半分の 8 件で1回だけ頼み直す。
    持ち時間：Cron の回は 600 秒、記事の回の中の補充は最大 300 秒（記事を書く時間 240 秒を残す）。
  - 応答の読み方（`lib/autopost/claude.ts`）：`stop_reason` が `end_turn` のときだけ書き終わった答え。`max_tokens`（途中で切れた）・`refusal`（断られた。
    `stop_details.category` を記録）は失敗＝公開も保存もしない（記事は同じ回で別の題材を試す）。本文は `text` のブロックだけをつなぐ（応答は `thinking` から始まることがある）。
  - **安全網**：新しいモデルが HTTP 400 `invalid_request_error` か 404 `not_found_error` で断ったら、その手順だけ前の `claude-sonnet-4-6`・前の依頼の形で1回だけやり直し、
    実行の記録に `modelFallback`（step・from・to・status・message）を残す。429・5xx・時間切れ（SDK の再試行に任せる）、refusal、検査の不合格では戻さない。
    **記録に `modelFallback` があったら**、その日も記事は出ている（前のモデルで書いた）が、新しい依頼の形を直すこと。
  - 費用の目安：記事1本 約 $0.04〜0.05（Sonnet 4.6。使ったトークンは記録していなかったので、2,670 文字・48.6 秒の記事から見積もり）→ 約 $0.035〜0.04
    （Sonnet 5.5。料金は 2/3、トークンは約 1.3 倍）。題材の補充 1 回（16 件）は実測 $0.073（Sonnet 4.6・入力 10,475・出力 2,760 トークン）→
    Haiku 5.5 の1回目（2026-12-07 夜・16 件）は実測 **$0.016**（入力 12,829・出力 30,147 トークン。出力の大半は考える分・146 秒）。
    毎回の記録に呼び出しごとのモデル・トークン・費用（`calls`・`usage`・`costUsd`）が残る。
  - プロンプトのキャッシュは使っていない：記事のプロンプトは約 1,500 トークンで、同じ回でもう一度送るのは試みが失敗したときだけ。
    題材は呼び出しごとにプロンプトが変わる（1 回目に足した題材が 2 回目に入る・半分で頼み直すときは件数が変わる）うえ、Haiku 5.5 の入力は安い（1 回 0.1 セントほど）。
- **二重投稿の防止**：その日の記事（Blob と content/blog）があれば書かない。実行中はその日の鍵 `blog/locks/<日付>.json`。記事は上書きしない。
- **記録**：毎回 `blog/runs/<日付>/<時刻>-<回>-<結果>-<題材>.json`（published / skipped / failed と理由・試した題材 `attempts`）。
  題材の補充は `blog/runs/<日付>/<時刻>-topics-<added|skipped|failed>.json`（足した題名・落ちた候補と理由・使ったトークンと費用の目安・秒数）。
  2026-12-07 夜から、記事の回にも呼び出しごとのモデル・stop_reason・トークン・費用（`calls`・`usage`・`costUsd`。試みごとの `attempts[].model`・`costUsd`）、
  題材の回にも呼び出しごとの行（`usage`：手順 topics／topics-half・モデル・stop_reason・トークン・費用）、安全網が働いたときは `modelFallback` が入る。
  見る場所：Vercel のダッシュボード → Storage → `marisa-kimitsu-hp-blog` → Browse。ログは Vercel の Logs で `blog.daily`・`blog.topics` を検索。
- **手で動かす**（Git Bash では先頭に `MSYS_NO_PATHCONV=1`）：記事 `vercel crons run /api/cron/daily-post`（その日の記事があれば何もしない）／
  題材 `vercel crons run "/api/cron/daily-post?slot=topics"`（30 本以上あれば何もしない）。
- **止める**：`vercel.json` の `crons` を消して再デプロイする（または Vercel のダッシュボード → Settings → Cron Jobs で無効にする）。
  題材の補充だけ止めるなら `?slot=topics` の行だけ消す（題材が尽きた日は、記事の回がその場で補充する）。
- **必要な環境変数（Vercel の Production）**：`ANTHROPIC_API_KEY`（チームの共有の環境変数）・`CRON_SECRET`・`BLOB_READ_WRITE_TOKEN`（ストアをつなぐと入る）・
  `NEXT_PUBLIC_SITE_URL`（公開の確認に使う本番のドメイン）。
- **Blob の記事を Git に移すとき・公開した記事を直すとき**：中身をそのまま `content/blog/<日付>-<slug>.md` に置けばよい（同じ slug は content/blog が優先されるので
  二重にならない。2026-12-16 に Blob の 3 本をこの方法で直した）。記事をやめるときは、`data/redirects.json` で近い固定ページへ恒久の転送（308。301 と同じ扱い）にする
  （転送元の記事は一覧・サイトマップに出ない。`lib/blog.ts`）。文章の決まりに合わない Blob の記事は、一覧・関連記事に出さない（`failsContentGuard`）。
- 旧ワークフロー `.github/workflows/daily-blog.yml` は定時の実行（schedule）を外した。手で動かすときは入力の `legacy` に `yes`
  （Vercel Cron を止めたときだけ。Blob の記事と自動の題材が見えないので、同じ日に2本になりうる・毎回その場で題材を作る）。

---

## 5. GitHub へ push する手順

```bash
# 初回のみ: リモートリポジトリを追加
git remote add origin https://github.com/YOUR_USER/marisa.git

# 変更をステージ・コミット
git add .
git commit -m "feat: 〇〇を追加"

# push
git push origin main
```

> ブランチ名が `master` の場合は `git push origin master` に変更してください。

---

## 6. Vercel へ接続・デプロイする手順

### 初回デプロイ

1. [vercel.com](https://vercel.com) にログイン（GitHub アカウント推奨）
2. **「Add New Project」** → GitHub リポジトリを選択してインポート
3. **Framework Preset** が `Next.js` になっていることを確認
4. **Environment Variables** に以下を追加:
   - `NEXT_PUBLIC_SITE_URL` = `https://www.momihogushi-marisa.jp`
   - `NEXT_PUBLIC_GA_ID` = GA4 測定ID（任意）
5. **Deploy** ボタンをクリック

### 2回目以降

`main` ブランチに push すると Vercel が自動でビルド・デプロイします。

### カスタムドメインの設定

Vercel プロジェクト → **Settings → Domains** からドメインを追加し、DNS の CNAME を `cname.vercel-dns.com` に向けてください。

---

## 7. 画像を追加・差し替えする場合の場所と命名ルール

### 画像の保存場所

すべての実写真は `public/` フォルダ直下に配置されています。

```
public/
├── LINE_ALBUM_もみほぐしMARISA_260615_1.jpg   ← 外観（夜）
├── LINE_ALBUM_もみほぐしMARISA_260615_2.jpg   ← 店内全景
├── LINE_ALBUM_もみほぐしMARISA_260615_3.jpg   ← 施術ベッド（温かみのある）
│   ... （37枚）
├── og-image.jpg                                ← OGP画像（1200×630px）
└── logo.png                                    ← ロゴ画像
```

### 画像番号と内容の対応表

| ファイル | 内容 | 主な使用ページ |
|---------|------|---------------|
| `_1.jpg` | 外観・夜 | サロン、アクセス |
| `_2.jpg` | 店内全景 | トップ、サロン、初めての方へ |
| `_3.jpg` | 施術ベッド（温かみ） | トップ、サロン |
| `_4.jpg` | 店内装飾・ニッチ | トップ、サロン |
| `_5.jpg` | 全身もみほぐし | スタッフ、全身疲労 |
| `_6.jpg` | 背中のもみほぐし | もみほぐし、セット |
| `_7.jpg` | 肩のクローズアップ | 肩こり、首こり |
| `_8.jpg` | 首・肩のクローズアップ | 肩こり |
| `_9.jpg` | 背中の上のほうのもみほぐし | 肩・首まわり |
| `_10.jpg` | 肩の施術 | 肩こり |
| `_11.jpg` | 体重を使った深圧 | スタッフ、初めての方 |
| `_12.jpg` | 深圧（別角度） | 腰痛 |
| `_13.jpg` | 脚のストレッチ | 足つぼ、脚のだるさ |
| `_14.jpg` | 腕・肘の施術 | 脚のだるさ |
| `_15.jpg` | 腰・お尻のクローズアップ | 腰痛 |
| `_16.jpg` | 後頭部・首の施術 | 首こり |
| `_17.jpg` | カウンター（温かみのある照明） | サロン |
| `_18.jpg` | カウンター（別角度） | 初めての方 |
| `_25.jpg` | ヘッドケア（仰向け） | ヘッドケア、眼精疲労、セット |
| `_26.jpg` | 頭・首のケアのクローズアップ | ヘッドケア |
| `_28.jpg` | 外観＋駐車場 | アクセス |
| `_31.jpg` | 白い店内（カーテン区切り） | サロン |
| `_34.jpg` | 白いリクライニングチェア | 足つぼ |
| `_35.jpg` | 個室＋リクライニングチェア | サロン |
| `_36.jpg` | 清潔感のある白い施術ベッド | サロン |
| `_37.jpg` | 施術ベッド（温かみ） | サロン |

### 画像を差し替える手順

1. 新しい写真を `public/` フォルダに保存
2. 命名ルール: `LINE_ALBUM_もみほぐしMARISA_260615_38.jpg`（連番で追加）
3. 該当ページの `.tsx` ファイルを開き、`src` の値を新しいファイル名に変更
4. `alt` テキストも内容に合わせて更新（写っているものを書く。例: `"スタッフが、うつ伏せのお客様の肩まわりをほぐしているようす"`）
5. `npm run dev` で表示を確認してから commit・push

### alt テキストの書き方ルール（2026-12-16 に変更）

- 写っているものを、目の見えない人にも分かる文で書く（「誰が・どこを・どうしている」「何がある部屋か」）
- 地域名・キーワードを並べない。「マッサージ」・症状の名前（肩こり・眼精疲労 など）は使わない（docs/content-rules.md）
- 例: `"白い平屋の外観と、道路沿いの看板"` `"カーテンで仕切られた、白い施術ベッドが並ぶ店内"`

---

## ページ構成（2026-12-16 から 48 ページ＋ブログ）

一覧と主に受け持つ検索語は docs/seo-plan.md の 4 章「ページと検索の言葉の対応表」（主な検索語＝各ページの `metadata.keywords` の1つ目。ページの間で重ねない）。サイトマップの元は `data/site-routes.ts`（`npm test` が実際のページと照らす）。

| まとまり | URL |
|---|---|
| トップ・予約 | `/` ・ `/reservation` ・ `/first` ・ `/access` ・ `/faq` |
| メニュー | `/menu` ・ `/menu/body-care` ・ `/menu/head` ・ `/menu/foot` ・ `/menu/set` ・ `/menu/acupuncture` ・ `/menu/beauty-acupuncture` |
| 部位・場面 | `/symptom` と 8 ページ（stiff-shoulder・lower-back・eye-fatigue・leg-fatigue・fatigue・desk-work・commute-fatigue・sports） |
| ご利用シーン | `/scene` と 11 ページ（after-work・night・same-day・parking・pair・men・ladies・holiday・before-sleep・stress・seniors） |
| 近隣エリア | `/area` ・ `/area/kisarazu` ・ `/area/futtsu` ・ `/area/sodegaura`（店はこの地域に無いことをはっきり書く。遠い地域のページは作らない） |
| ガイド | `/guide` と 6 ページ（what-is-momihogushi・course-selection・head-care・foot-reflexology・frequency・after-care） |
| お店 | `/concept` ・ `/staff` ・ `/salon` ・ `/privacy`（noindex） |
| ブログ | `/blog` ・ `/blog/[slug]` ・ `/blog/category/[category]` |

消したページ（2026-12-16。中身の薄い地域のページ・同じ疑問のページ・症状の名前のページ・重なる記事）は、どれも近いページへ恒久の転送（308。301 と同じ扱い）
（`data/redirects.json`・195 件。`next.config.ts` が読む。`/news` は `/blog` へ 308）。

---

## サイトの守り（2026-12-16 から）

| 守るもの | しくみ | 動かし方 |
|---|---|---|
| 料金・営業時間（表示の文も）・定休日・駐車場・電話・住所・スタッフと経験年数・資格（AI が勝手に変えない） | 置き場所（`lib/constants.ts`・`data/menu.ts`・`data/staff.ts`）と控え（`data/facts-lock.ts`）を比べる。**`npm run build` の最初に走り、違えばビルドが止まる** | `npm run check:facts` |
| 文章の決まり・料金表に無い金額・店と違う営業時間 | `lib/content-guard.ts` をページ・部品・データ・ブログの全部にかける。自動投稿の記事にも公開前にかける（保存する形＝題名・説明・タグ・本文で。URL・電話番号も見る） | `npm run check:content`（`--warn` で注意も） |
| 鍼灸・美容鍼の予約の窓口（ホットペッパーに出さない） | `lib/booking-routes.ts` の `ACUPUNCTURE_PATHS` で、スマホ下のバー・ヘッダーのメニュー・フッターのホットペッパーを外す | 画面で確かめる |
| ページ・リンク・転送・サイトマップ・題材の一覧の食い違い | `lib/__tests__/site.test.ts` | `npm test` |
| 自動投稿（題材の選び方・公開前の検査・90 日の計画・季節） | `lib/autopost/__tests__/` | `npm test` |

変更を本番に出す前に `npm test`・`npm run check:content`・`npm run build` を通す。

---

## 計測（GA4）

- Vercel の環境変数 `NEXT_PUBLIC_GA_ID` に測定 ID を入れて再デプロイすると動く（入れるまでは何も読み込まない・送らない）。
- 送るイベント（`lib/analytics.ts`・`instrumentation-client.ts`）：`booking_click`（`channel`＝official（公式WEB予約）／hotpepper、`hpb_page`）、
  `phone_click`・`map_click`・`social_click`・`line_click`。どれも `placement`（ページのどこ。`data-cta`）・`course_id`（`data-course`）・`page_path` つき。
- GA4 の管理画面で `booking_click` と `phone_click` を**キーイベント**にする。予約の**完了**は外の予約システムの中で起きるので、サイトでは測れない
  （押した数＝予約の数ではない。完了の数は公式WEB予約・ホットペッパービューティーの管理画面で見る）。
- メニューのページの閲覧・予約のページ（`/reservation`）に着いた数は、GA4 の標準の page_view で見られる。
- 氏名・電話番号・体の悩みなどの個人の情報は送らない（送るのはボタンの種類と場所だけ）。

---

## TODO（2026-12-16 時点）

- [x] 電話番号・郵便番号（299-1163）・営業時間・駐車場・料金を公式WEB予約とホットペッパービューティーで確かめて反映（控えは `data/facts-lock.ts`）
- [x] OGP 画像（`public/og-image.jpg`・1200×630）
- [x] スタッフ（`data/staff.ts`。ホットペッパービューティーの掲載どおり）
- [ ] Google Analytics 4 の測定 ID を Vercel に入れ、`booking_click`・`phone_click` をキーイベントにする（上の「計測」）
- [ ] Google Search Console にサイトマップを送り、転送（308）したページの扱いと、/menu・/scene・/area の登録を確かめる
- [ ] Google ビジネスプロフィール・ホットペッパービューティーの「ウェブサイト」に公式サイトの URL を入れる（いまはホットペッパーから公式サイトへのリンクが無い）
- [ ] オーナーに確かめること（docs/content-rules.md の 6 章）
- [ ] 使っていない画像の整理（`public/0V2A1767_02.JPG`・`public/0V2A1787_0.JPG`・`public/logo (2).jpg`・スクリーンショットの PNG など。使っていないことを確かめてから）

---

## 技術スタック

- **フレームワーク**: Next.js 16 (App Router)
- **言語**: TypeScript
- **スタイル**: Tailwind CSS v4（CSS-first configuration）
- **アニメーション**: CSS のトランジションだけ（framer-motion は 2026-12-16 に依存から外した）
- **フォント**: 日本語は端末のフォント（iPhone・Mac はヒラギノ、Android は Noto Sans CJK、Windows はメイリオ）。英字の見出しは Cormorant Garamond（next/font/google）。
  2026-12-16 に Noto Sans JP（Web フォント）をやめた：スマホの表示が LCP 6〜9 秒かかっていたため（理由と戻し方は `app/layout.tsx`）
- **ブログ**: Markdown（content/blog）＋ Vercel Blob（Vercel Cron の自動投稿）
- **SEO**: next/metadata, JSON-LD（HealthAndBeautyBusiness を layout で1回・WebSite・FAQPage・BreadcrumbList・Service・BlogPosting。`lib/schema.ts`）
- **デプロイ**: Vercel
- **バージョン管理**: GitHub
