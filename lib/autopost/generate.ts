/**
 * もみほぐしMARISA 君津店 — 毎日1記事を自動生成する（題材を選ぶ → Claude で書く → 前付けつきの Markdown にする → 保存）。
 *
 * もとは scripts/generate-daily-post.ts（GitHub Actions から呼び、content/blog/ に保存して main へ push）にあった処理を、
 * 中身を変えずにここへ移した（題材・プロンプト・モデル・記事の形は同じ）。保存先だけを差し替えられるようにしてある（lib/autopost/store.ts）：
 *   - 本番（2026-12-07 から）：Vercel Cron → app/api/cron/daily-post/route.ts → BlobStore（Vercel Blob の blog/posts/<日付>/<slug>.md）
 *   - 手で動かす GitHub Actions（legacy）：scripts/generate-daily-post.ts → FileStore（content/blog/<日付>-<slug>.md）
 *
 * 2026-12-07 夕（依頼者の指示「補充しなくても全てのページ完全自動で投稿されるようにして」「下書きせずにそのまま反映させて」）：
 *   - 題材：下の TOPICS（手で選んだ 32 本。この日までに全部使い切っていた）を先に、そのあとは自動で作った題材（lib/autopost/topics.ts。
 *     Blob の blog/state/topics-auto.json）を古い順に使う。もとは使い切ったあと TOPICS をランダムに選び直して日付を付けていた
 *     （同じ題名の記事が最大 10 本並んだ）→ やめた。題材が無ければ、その場で1回だけ補充してから書く
 *   - 失敗した記事は公開しない・下書きにも置かない。同じ実行の中で別の題材を試す（最大 3 本。時間の残りを見て）。
 *     その日に失敗した題材は、その日はもう選ばない（予備の回は別の題材で書く）
 *
 * 2026-12-07 夜（依頼者の指示「他にも費用が無駄にかさんでるサイトは安く抑えれるようにして　なるべくクオリティを落とさずに」）：
 *   - 記事を書くモデルを Sonnet 4.6 → Sonnet 5.5 に（同じ Sonnet の新しい版で、料金は入力 $3→$2・出力 $15→$10 / 100 万トークン）。
 *     Sonnet 4.6 は thinking を付けずに呼んでいた（＝考えずに書く・effort は既定の high）ので、同じく考えずに書く
 *     thinking: between_tools・effort high にした（adaptive にすると考える分のトークンが増える）。プロンプトは1字も変えていない。
 *     max_tokens は 4096 → 16000（新しいモデルは同じ文が約 3 割多いトークンになる。1.3 倍以上・16000 以上の決まり）
 *   - 呼び出しは lib/autopost/claude.ts を通す（stop_reason を先に見る・text のブロックだけを読む・持ち時間で打ち切る・
 *     Sonnet 5.5 が 400／404 で断ったら、その回だけ前の Sonnet 4.6・前の形で書き直して modelFallback を記録に残す）
 */
import Anthropic from '@anthropic-ai/sdk'
import matter from 'gray-matter'
import { inSeason, seasonOf } from './season-guard'
import { callClaude, sumCost, sumUsage, type ClaudeCallLog, type ClaudeUsage, type ModelFallback } from './claude'

/** 記事を書くモデル（2026-12-07 夜から。前は claude-sonnet-4-6） */
export const MODEL = 'claude-sonnet-5-5'
/** 記事の effort（Sonnet 4.6 のときの既定と同じ high） */
export const WRITER_EFFORT = 'high'
/** 記事の応答の上限（前の 4096 × 1.3 以上・16000 以上。16000 ならストリーミングなしで送れる） */
export const WRITER_MAX_TOKENS = 16000
/** 安全網で戻す前のモデルと上限（前の依頼の形そのまま） */
export const PREVIOUS_MODEL = 'claude-sonnet-4-6'
export const PREVIOUS_MAX_TOKENS = 4096

// ─── 設定 ────────────────────────────────────────────────────────────────────

export const SITE = {
  name: 'もみほぐしMARISA 君津店',
  url: 'https://marisa-kimitsu-hp.vercel.app',
  area: '君津市・木更津市・袖ケ浦市・富津市',
  business: 'もみほぐし・リラクゼーション・マッサージ・鍼灸',
  hours: '10:00〜24:00（最終受付 23:00）',
  access: '千葉県君津市杢師3-20-10 / 君津駅から車5分 / 無料駐車場あり',
}

// ─── トピックプール ────────────────────────────────────────────────────────────

export type Topic = {
  title: string
  slug: string
  category: string
  tags: string[]
}

/** 自動で作った題材（lib/autopost/topics.ts が作って確かめ、Blob の blog/state/topics-auto.json に置く）。書き方は手の題材と同じ */
export type AutoTopic = Topic & {
  source: 'auto'
  /** 作った時刻（ISO）。古い順に使う */
  createdAt: string
  /** 題材が頼る事実（lib/autopost/topics.ts の FACTS の id か、事実の文からそのまま抜き出した語句） */
  factsUsed: string[]
  /** 検索する人が知りたいこと */
  searchIntent: string
}

/** 既にある記事（content/blog と Blob。題材を選ぶ・題材を作るときの重なりの確かめに使う） */
export type PostMeta = { slug: string; title: string; tags: string[]; category: string; date: string }

/** 題材の補充の結果（実行の記録にも残す） */
export type ReplenishOutcome = {
  status: 'added' | 'skipped' | 'failed'
  reason?: string
  added: number
  rejected: number
  unusedBefore: number
  unusedAfter: number
  calls: number
  titles: string[]
  /** API の費用の目安（米ドル。2026-12-07 夜から） */
  costUsd?: number
  /** 安全網が働いたとき（Haiku 5.5 が 400／404 で断り、前の Sonnet 4.6・前の形でやり直した） */
  modelFallback?: ModelFallback
}

/** 自動の題材の置き場所（本番は lib/autopost/topics.ts の AutoTopicStore） */
export interface TopicSource {
  /** 自動の題材（古い順） */
  list(): Promise<AutoTopic[]>
  /**
   * 題材を作って足す（API の呼び出しは maxCalls 回まで。使っていない題材が threshold 以上になったらやめる）。
   * timeoutMs：補充に使ってよい時間（過ぎたら呼び出しを打ち切る）
   */
  replenish(input: {
    posts: PostMeta[]
    avoid: string[]
    trigger: string
    maxCalls: number
    threshold: number
    timeoutMs?: number
  }): Promise<ReplenishOutcome>
}

export const TOPICS: Topic[] = [
  // ── 君津・地域情報 ──
  {
    title: '君津でマッサージを探している方へ：もみほぐしMARISAの通いやすさについて',
    slug: 'kimitsu-massage-intro',
    category: 'kimitsu',
    tags: ['君津 マッサージ', '君津 もみほぐし', '君津 リラクゼーション', '通いやすい'],
  },
  {
    title: '君津市で仕事帰りに使えるマッサージサロン：夜0時まで営業のMARISAをご紹介',
    slug: 'kimitsu-after-work-massage',
    category: 'kimitsu',
    tags: ['君津 仕事帰り マッサージ', '君津 夜 マッサージ', '君津 もみほぐし', '仕事帰り'],
  },
  {
    title: '君津でリラクゼーションサロンを探す方へ：MARISA 君津店の特徴と通い方',
    slug: 'kimitsu-relaxation-salon',
    category: 'kimitsu',
    tags: ['君津 リラクゼーション', '君津 マッサージ', '君津 サロン', 'リラクゼーション'],
  },
  {
    title: '木更津からMARISA 君津店へのアクセス：車で20分圏内の本格もみほぐしサロン',
    slug: 'kisarazu-access-marisa',
    category: 'kimitsu',
    tags: ['木更津 マッサージ', '木更津 もみほぐし', '君津 マッサージ', '木更津近郊'],
  },
  {
    title: '袖ケ浦からお越しの方へ：君津市MARISA 君津店までのアクセスと施術案内',
    slug: 'sodegaura-marisa-access',
    category: 'kimitsu',
    tags: ['袖ケ浦 マッサージ', '袖ケ浦 もみほぐし', '君津 マッサージ', 'アクセス'],
  },
  {
    title: '富津からも通えるリラクゼーションサロン：MARISA 君津店の施術メニューとアクセス',
    slug: 'futtsu-marisa-guide',
    category: 'kimitsu',
    tags: ['富津 マッサージ', '富津 もみほぐし', '君津 リラクゼーション', 'アクセス'],
  },
  {
    title: '君津市でペアで使えるマッサージサロン：ベッド3台完備のMARISAでカップル・家族利用',
    slug: 'kimitsu-pair-massage',
    category: 'kimitsu',
    tags: ['君津 マッサージ', '君津 ペア利用', '君津 カップル', 'ペア施術'],
  },
  {
    title: '君津市で女性も利用しやすいリラクゼーションサロン：MARISAの環境と配慮',
    slug: 'kimitsu-women-friendly-salon',
    category: 'kimitsu',
    tags: ['君津 女性 マッサージ', '君津 女性 リラクゼーション', '君津 もみほぐし', '女性向け'],
  },
  // ── ケア・お悩み別 ──
  {
    title: '君津の肩こりケア：デスクワーク・スマホ疲れに効くもみほぐしの選び方',
    slug: 'kimitsu-stiff-shoulder-care',
    category: 'care',
    tags: ['君津 肩こり', '肩こり ケア', 'デスクワーク 肩こり', '君津 もみほぐし'],
  },
  {
    title: '君津の腰のつらさケア：腰痛持ちの方がMARISAのもみほぐしを選ぶ理由',
    slug: 'kimitsu-lower-back-care',
    category: 'care',
    tags: ['君津 腰痛', '腰のつらさ ケア', '腰痛 もみほぐし', '君津 マッサージ'],
  },
  {
    title: 'デスクワークの肩こりが抜けない方へ：体の負担をやわらげるもみほぐしのポイント',
    slug: 'desk-work-shoulder-care',
    category: 'care',
    tags: ['デスクワーク 肩こり', 'デスクワーク 疲れ', '肩こり ケア', 'もみほぐし'],
  },
  {
    title: '立ち仕事で足がだるい・むくむ方へ：足つぼ・リフレクソロジーのケア方法',
    slug: 'standing-work-foot-care',
    category: 'care',
    tags: ['立ち仕事 足の疲れ', '足つぼ', 'むくみ ケア', 'リフレクソロジー'],
  },
  {
    title: '子育て世代の疲れをリセットするリラクゼーション：MARISAで体を整える',
    slug: 'parenting-fatigue-relax',
    category: 'care',
    tags: ['子育て 疲れ', 'ママ リラクゼーション', '君津 もみほぐし', '疲労回復'],
  },
  {
    title: '君津で疲労回復を目的にリラクゼーションサロンを選ぶ方へ',
    slug: 'kimitsu-fatigue-recovery',
    category: 'care',
    tags: ['君津 疲労回復', '疲れ解消', 'リラクゼーション', '君津 マッサージ'],
  },
  {
    title: '睡眠の質が気になる方へ：リラクゼーションが夜の休息をサポートする理由',
    slug: 'sleep-quality-relaxation',
    category: 'care',
    tags: ['睡眠 リラクゼーション', '睡眠の質', 'リラクゼーション 効果', '疲労回復'],
  },
  {
    title: '君津のヘッドケア・眼精疲労対策：スマホ・PCで頭が重い方に',
    slug: 'kimitsu-head-care-eye-fatigue',
    category: 'care',
    tags: ['君津 ヘッドケア', '君津 ヘッドスパ', '眼精疲労', '頭の重さ'],
  },
  // ── メニュー紹介 ──
  {
    title: 'もみほぐしの施術時間の選び方：45分・60分・90分・120分の違いを解説',
    slug: 'momihogushi-time-selection',
    category: 'menu',
    tags: ['もみほぐし 時間', 'もみほぐし 選び方', 'コース 選び方', 'MARISAメニュー'],
  },
  {
    title: 'ヘッドセットコースの魅力：もみほぐし＋ヘッドケアで体も頭もスッキリする理由',
    slug: 'head-set-course-appeal',
    category: 'menu',
    tags: ['ヘッドセット', 'セットコース', 'ヘッドケア', 'もみほぐし組み合わせ'],
  },
  {
    title: 'もみほぐしと足つぼを組み合わせるセットコースの効果：全身の疲れをまとめてケア',
    slug: 'body-care-foot-set-benefits',
    category: 'menu',
    tags: ['足つぼ セット', 'もみほぐし 足つぼ', 'セットコース', '全身ケア'],
  },
  {
    title: '君津のヘッドスパ・ヘッドケアとは：MARISAのドライ式ヘッドケアについて',
    slug: 'kimitsu-head-spa-guide',
    category: 'menu',
    tags: ['君津 ヘッドスパ', '君津 ヘッドケア', 'ドライ ヘッドケア', '眼精疲労'],
  },
  {
    title: '君津の足つぼ・リフレクソロジーとは：施術の流れと選び方のポイント',
    slug: 'kimitsu-foot-reflexology-guide',
    category: 'menu',
    tags: ['君津 足つぼ', 'リフレクソロジー', '足つぼ 効果', '施術 流れ'],
  },
  {
    title: '鍼灸メニューのある君津のリラクゼーションサロン：MARISAの鍼灸師による施術',
    slug: 'kimitsu-acupuncture-menu',
    category: 'menu',
    tags: ['君津 鍼灸', '鍼灸 リラクゼーション', '鍼灸師', 'もみほぐし 鍼灸'],
  },
  {
    title: '美容鍼（美顔鍼）とは：顔周りのケアを目的とした鍼灸施術の基本知識',
    slug: 'beauty-acupuncture-guide',
    category: 'menu',
    tags: ['美容鍼', '美顔鍼', '鍼灸 美容', '君津 美容鍼'],
  },
  {
    title: '君津の全身もみほぐし：120分コースで全身をじっくりケアするメリット',
    slug: 'kimitsu-full-body-120min',
    category: 'menu',
    tags: ['君津 全身もみほぐし', 'もみほぐし 120分', '全身ケア', '君津 マッサージ'],
  },
  // ── ライフスタイル ──
  {
    title: '定期的にもみほぐしサロンに通うことで変わること：週1・月2回のメンテナンスの効果',
    slug: 'regular-momihogushi-benefits',
    category: 'lifestyle',
    tags: ['定期メンテナンス', '通い方 頻度', 'リラクゼーション 習慣', '身体ケア'],
  },
  {
    title: '仕事帰りにリラクゼーションサロンを活用するライフスタイル：夜0時まで営業の使い方',
    slug: 'after-work-relaxation-lifestyle',
    category: 'lifestyle',
    tags: ['仕事帰り マッサージ', 'リラクゼーション 習慣', '君津 夜 マッサージ', 'ライフスタイル'],
  },
  {
    title: '身体のメンテナンスをルーティン化する方法：疲れを溜めない生活の作り方',
    slug: 'body-maintenance-routine',
    category: 'lifestyle',
    tags: ['身体メンテナンス', '疲れ 溜めない', 'ルーティン', 'セルフケア'],
  },
  {
    title: '季節の変わり目に体が重くなる理由とリラクゼーションケアの活用法',
    slug: 'seasonal-change-body-care',
    category: 'lifestyle',
    tags: ['季節の変わり目 疲れ', '体の重さ', 'リラクゼーション', '身体ケア'],
  },
  // ── 初めての方へ ──
  {
    title: '初めてのリラクゼーションサロン選び：何を基準にすればいい？失敗しないポイント',
    slug: 'first-relaxation-salon-guide',
    category: 'beginner',
    tags: ['初めて リラクゼーション', 'サロン選び', 'もみほぐし 初めて', '初心者'],
  },
  {
    title: 'もみほぐしとマッサージ・整体の違い：自分に合ったリラクゼーションを選ぶコツ',
    slug: 'momihogushi-vs-seitai',
    category: 'beginner',
    tags: ['もみほぐし 違い', '整体 比較', 'マッサージ 種類', 'サロン選び'],
  },
  {
    title: 'もみほぐしサロンで初めて施術を受けるときの流れ：予約から帰宅まで',
    slug: 'first-visit-guide',
    category: 'beginner',
    tags: ['もみほぐし 初めて', '施術の流れ', '予約方法', '君津 もみほぐし'],
  },
  {
    title: 'もみほぐしを受けた後の過ごし方：施術後に気をつけると効果を感じやすくなること',
    slug: 'after-session-care',
    category: 'beginner',
    tags: ['施術後 過ごし方', 'もみほぐし アフターケア', 'リラクゼーション 効果', '身体ケア'],
  },
]

// ─── ヘルパー ──────────────────────────────────────────────────────────────────

/**
 * 題材を選ぶ。手の題材（TOPICS）で未使用のものを先に（選び方はもとのまま：記事の少ないカテゴリから）、
 * 無ければ自動の題材で未使用のものを古い順に。avoid（その日に失敗した題材）は選ばない。何も無ければ null
 */
export function pickTopic(existingSlugs: string[], autoTopics: AutoTopic[] = [], avoid: string[] = [], today: string = todayStr()): Topic | null {
  const skip = new Set(avoid)
  // 季節が合わない題材は、その日は選ばない（使わないことにはしない。季節が来たら選ぶ。古い順の中の位置もそのまま）
  const available = TOPICS.filter((t) => !existingSlugs.includes(t.slug) && !skip.has(t.slug) && topicInSeason(t, today))

  if (available.length > 0) {
    // カテゴリをバランス良く選ぶ
    const categoryCount: Record<string, number> = {}
    for (const slug of existingSlugs) {
      const topic = TOPICS.find((t) => t.slug === slug)
      if (topic) {
        categoryCount[topic.category] = (categoryCount[topic.category] || 0) + 1
      }
    }
    // 記事数が少ないカテゴリを優先
    available.sort((a, b) => {
      const countA = categoryCount[a.category] || 0
      const countB = categoryCount[b.category] || 0
      return countA - countB
    })
    return available[0]
  }

  // 手の題材を使い切ったら、自動の題材を古い順に（2026-12-07 までは、ここで手の題材をランダムに選び直して slug に日付を付けていた）
  const used = new Set(existingSlugs)
  const next = autoTopics
    .map((t, i) => ({ t, i }))
    .sort((a, b) => a.t.createdAt.localeCompare(b.t.createdAt) || a.i - b.i)
    .find(({ t }) => !used.has(t.slug) && !skip.has(t.slug) && topicInSeason(t, today))
  return next ? next.t : null
}

/** 題名と検索語から読んだ季節（季節の語・地名などの除外は season-guard.ts） */
export const topicSeason = (t: { title: string; tags: string[] }) => seasonOf([t.title, ...t.tags].join(' '))

/** その日に記事にしてよい題材か（季節の語が無ければいつでも）。2026-12-07 夜の第4回から */
export const topicInSeason = (t: { title: string; tags: string[] }, today: string) => inSeason(topicSeason(t).months, today)

/** 使っていないが、今日は季節が合わなくて選ばれない題材（実行の記録・点検用） */
export function seasonDeferredTopics(existingSlugs: string[], autoTopics: AutoTopic[], today: string = todayStr()): Topic[] {
  const used = new Set(existingSlugs)
  return [...TOPICS, ...autoTopics].filter((t) => !used.has(t.slug) && !topicInSeason(t, today))
}

/** 使っていない題材の数（手の題材＋自動の題材。題材の補充の目安） */
export function countUnusedTopics(existingSlugs: string[], autoTopics: AutoTopic[], today: string = todayStr()): number {
  const used = new Set(existingSlugs)
  // 今日選べるものだけ数える（季節の外の題材で埋まって補充が止まらないように）
  const ok = (t: { title: string; tags: string[]; slug: string }) => !used.has(t.slug) && topicInSeason(t, today)
  return TOPICS.filter(ok).length + autoTopics.filter(ok).length
}

export function todayStr(): string {
  const now = new Date()
  // JST (UTC+9)
  const jst = new Date(now.getTime() + 9 * 60 * 60 * 1000)
  return jst.toISOString().slice(0, 10)
}

// ─── 記事生成 ─────────────────────────────────────────────────────────────────

/** 記事のプロンプト（2026-12-07 夜にモデルを変えたときも、文は1字も変えていない） */
export function writerPrompt(topic: Topic): { systemPrompt: string; userPrompt: string } {
  const systemPrompt = `あなたは${SITE.name}のブログ執筆者です。
${SITE.name}は${SITE.area}を主な対象エリアとする${SITE.business}サロンです。

営業時間: ${SITE.hours}
アクセス: ${SITE.access}

記事執筆のルール:
- 日本語で書く
- 2,000〜3,500文字の記事にする
- SEO的に有益で、サロンらしく自然で読みやすい文章にする
- 地域名（君津・木更津・袖ケ浦・富津）とサービス名を自然に含める
- H2（## ）・H3（### ）を使って読みやすく構成する
- 導入文・本文・まとめの構成にする
- 「治る」「改善する」「治療」「診断」「必ず効果がある」「痛みがなくなる」「No.1」などの表現は使わない
- 「身体の状態に合わせたケア」「不調を感じる部位へのアプローチ」「日々のメンテナンス」「負担をやわらげるサポート」「すっきり感を目指す」のような表現はOK
- 医療行為との混同を招く断定表現は禁止
- 根拠のないNo.1・最安・保証などの表現は禁止
- AIが書いた感の強いテンプレート的な文章は避ける
- 記事の末尾にMARISA 君津店への自然な誘導を入れる（押し売り感なく）
- 実際のサロン情報（営業時間・アクセス・駐車場・当日予約OK）は正確に含めてよい
- 内部リンク候補: /menu（メニュー）、/reservation（ご予約）、/faq（よくある質問）、/first（初めての方へ）、/access（アクセス）
- Markdownの本文のみを出力し、frontmatterは出力しない
- コードブロックで囲まない（Markdownをそのまま出力）`

  const userPrompt = `以下のテーマでブログ記事を書いてください。

テーマ: ${topic.title}
カテゴリ: ${topic.category}
対象キーワード: ${topic.tags.join('・')}

記事の構成:
1. 導入（テーマの背景・読者のお悩みへの共感）
2. 本文（H2・H3で2〜4章に分けた具体的な内容）
3. まとめ・MARISA 君津店の紹介

本文のみ出力してください（frontmatterは不要）。`

  return { systemPrompt, userPrompt }
}

/**
 * 記事の依頼（API に送る中身）。
 *   body：Sonnet 5.5。Sonnet 4.6 と同じく考えずに書く（thinking: between_tools。Sonnet 5.5 では disabled が 400 になるので、
 *         これが「考えない」いちばん低い設定）・effort high・max_tokens 16000・ストリーミングなし。temperature などは送らない
 *   previous：安全網で戻す前の形（2026-12-07 夜までの依頼そのまま：Sonnet 4.6・max_tokens 4096・thinking も effort も付けない）
 */
export function writerRequests(topic: Topic) {
  const { systemPrompt, userPrompt } = writerPrompt(topic)
  const messages = [{ role: 'user' as const, content: userPrompt }]
  return {
    body: {
      model: MODEL,
      max_tokens: WRITER_MAX_TOKENS,
      system: systemPrompt,
      messages,
      thinking: { type: 'between_tools' },
      output_config: { effort: WRITER_EFFORT },
    },
    previous: {
      model: PREVIOUS_MODEL,
      max_tokens: PREVIOUS_MAX_TOKENS,
      messages,
      system: systemPrompt,
    },
  }
}

export type WriteOptions = {
  /** この呼び出しに使ってよい時間（実行の持ち時間の残り）。過ぎたら打ち切る */
  timeoutMs?: number
  /** API の応答ごとに呼ぶ（費用の集計） */
  onCall?: (log: ClaudeCallLog) => void
  /** 安全網が働いたときに呼ぶ */
  onFallback?: (fb: ModelFallback) => void
}

export async function generatePost(topic: Topic, client: Anthropic = new Anthropic(), opts: WriteOptions = {}): Promise<string> {
  const { body, previous } = writerRequests(topic)
  // 応答の読み方（lib/autopost/claude.ts）：stop_reason が end_turn 以外（max_tokens＝途中で切れた・refusal＝断られた）は失敗として投げる。
  // 本文は text のブロックだけをつなぐ。Sonnet 5.5 が 400／404 で断ったら、前の Sonnet 4.6・前の形で1回だけ書き直す
  const r = await callClaude(client, {
    step: 'write',
    body,
    stream: false,
    previous,
    deadlineMs: opts.timeoutMs === undefined ? undefined : Date.now() + opts.timeoutMs,
    onCall: opts.onCall,
    onFallback: opts.onFallback,
  })
  return r.text.trim()
}

/** 記事の本文の最低の文字数（2026-12-07 追加。これまでの 161 本は 2,630〜3,851 文字。断り文や空の応答を公開しない） */
export const MIN_ARTICLE_CHARS = 1000

// ─── 記事のファイル ────────────────────────────────────────────────────────────

/** 記事のファイル（前付けつきの Markdown）。content/blog のファイルと Vercel Blob の記事で同じ形 */
export function buildPostFile(topic: Topic, body: string, today: string): string {
  // description: 本文の最初の段落から抽出
  const firstParagraph = body
    .split('\n')
    .filter((line) => line.trim() && !line.startsWith('#'))
    .slice(0, 1)
    .join('')
    .slice(0, 120)

  return matter.stringify(body, {
    title: topic.title,
    slug: topic.slug,
    description: firstParagraph,
    date: today,
    category: topic.category,
    tags: topic.tags,
  })
}

// ─── 保存先と実行 ──────────────────────────────────────────────────────────────

export type LockResult = { ok: true; ref: string } | { ok: false; reason: string }

/** 記事の保存先（lib/autopost/store.ts の FileStore・BlobStore） */
export interface PostStore {
  kind: 'file' | 'blob'
  /** その日の実行を始めてよいか（その日の記事がある・ほかの実行が動いている → ok: false） */
  acquireLock(today: string, force?: boolean): Promise<LockResult>
  /** 既にある記事の slug（題材を選ぶのに使う。もとの getExistingSlugs） */
  listExistingSlugs(): Promise<string[]>
  /** 既にある記事（題名・キーワードつき。題材を作るときに重なりを避けるのに使う） */
  listExistingPosts(): Promise<PostMeta[]>
  /** 記事を保存する（鍵はどの結果でも返す） */
  save(ref: string, input: { today: string; topic: Topic; body: string }): Promise<{ slug: string; path: string }>
  /** 保存しないで終わるとき（書いて見るだけ・失敗）に鍵を返す */
  release(ref: string): Promise<void>
}

/** 1本の題材を試した結果（失敗した試みは原稿と理由を実行の記録にだけ残す。blog/drafts には置かない） */
export type Attempt = {
  topicId: string
  title: string
  source: 'static' | 'auto'
  ok: boolean
  reason?: string
  chars?: number
  ms: number
  /** 失敗した試みの原稿（書けていれば） */
  article?: string
  /** この試みで最後に答えたモデルと、この試みの API の費用の目安（2026-12-07 夜から） */
  model?: string
  costUsd?: number
}

export type RunResult = {
  status: 'published' | 'skipped' | 'failed' | 'dry-run'
  reason?: string
  slug?: string
  title?: string
  /** 題材の slug（日付の付かないもの。実行の記録の名前に使う） */
  topicId?: string
  category?: string
  /** 本文の文字数 */
  chars?: number
  path?: string
  model: string
  durationMs: number
  /** 書いて見るだけの回の記事（保存しない） */
  file?: string
  /** 試した題材（成功・失敗とも。最大 MAX_TOPIC_ATTEMPTS） */
  attempts?: Attempt[]
  /** 題材が無くて、その場で補充したとき */
  replenish?: ReplenishOutcome
  /** 使っていないが、その日は季節が合わなくて選ばなかった題材（件数と先頭 5 件の題名。使わないことにはしていない） */
  seasonDeferred?: number
  seasonDeferredTitles?: string[]
  /** 記事の API の呼び出し（2026-12-07 夜から：手順・モデル・stop_reason・トークン・費用の目安。題材の補充の分は題材の記録に） */
  calls?: ClaudeCallLog[]
  usage?: ClaudeUsage
  costUsd?: number
  /** 安全網が働いたとき（Sonnet 5.5 が 400／404 で断り、前の Sonnet 4.6・前の形で書き直した） */
  modelFallback?: ModelFallback
}

export const topicIdOf = (slug: string) => slug.replace(/-\d{8}$/, '')

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : String(err)).slice(0, 500)

/** 1回の実行で試す題材の数の上限（2026-12-07 の依頼「下書きせずにそのまま反映」：失敗したら別の題材で書き直す） */
export const MAX_TOPIC_ATTEMPTS = 3
/** 1回の実行の持ち時間（関数の上限 maxDuration 800 秒より短く）。次の題材は「経過＋1.3×いちばん長かった試み＋60 秒」が収まるときだけ */
export const RUN_BUDGET_MS = 600_000
/** その場で補充するときの API の呼び出しの上限・使っていない題材の目安（Cron の slot=topics と同じ目安） */
export const TOPIC_THRESHOLD = 30
/**
 * 記事の回の中で題材を補充するときに使ってよい時間（2026-12-07 夜から。題材は Haiku 5.5 が考えてから答えるので時間がかかる）。
 * 補充のあとに記事を書く時間 WRITE_RESERVE_MS を必ず残す
 */
export const TOPIC_INLINE_BUDGET_MS = 300_000
export const WRITE_RESERVE_MS = 240_000

/**
 * 1回分の自動投稿（もとのスクリプトの main と同じ順番：既存の記事 → 題材 → 書く → 保存）。
 * 例外は投げずに結果で返す（status: failed と理由）。
 * 書けなかった・検査に通らなかった題材は公開しない。同じ実行の中で別の題材を試す（最大 MAX_TOPIC_ATTEMPTS 本）。
 * topics を渡すと、手の題材を使い切ったあと自動の題材を使い、それも無ければ1回だけ補充する
 */
export async function runDailyPost(opts: {
  store: PostStore
  topics?: TopicSource
  /** その日に失敗した題材（選ばない） */
  avoidTopics?: string[]
  dryRun?: boolean
  force?: boolean
  client?: Anthropic
  budgetMs?: number
  /** 試験用（記事を書く関数の差し替え） */
  write?: (topic: Topic) => Promise<string>
  /** 試験用（時計） */
  now?: () => number
}): Promise<RunResult> {
  const { store, dryRun = false, force = false } = opts
  const now = opts.now ?? Date.now
  const budget = Math.min(opts.budgetMs ?? RUN_BUDGET_MS, RUN_BUDGET_MS)
  const started = now()
  // 記事の API の呼び出しと安全網（実行の記録に残す）
  const calls: ClaudeCallLog[] = []
  const fallbacks: ModelFallback[] = []
  // その日は季節が合わなくて選ばなかった題材の題名（記録用）
  let deferredTitles: string[] = []
  const done = (r: Omit<RunResult, 'model' | 'durationMs'>): RunResult => ({
    ...r,
    ...(deferredTitles.length ? { seasonDeferred: deferredTitles.length, seasonDeferredTitles: deferredTitles.slice(0, 5) } : {}),
    // 最後に答えたモデル（安全網で前のモデルが書いた回は claude-sonnet-4-6）。API を呼ばなかった回は MODEL
    model: calls.length ? calls[calls.length - 1].model : MODEL,
    durationMs: now() - started,
    ...(calls.length ? { calls, usage: sumUsage(calls), costUsd: sumCost(calls) } : {}),
    ...(fallbacks.length ? { modelFallback: fallbacks[0] } : {}),
  })

  if (!process.env.ANTHROPIC_API_KEY && !opts.write) {
    return done({ status: 'failed', reason: 'ANTHROPIC_API_KEY が設定されていません' })
  }

  const today = todayStr()
  let lock: LockResult
  try {
    lock = await store.acquireLock(today, force)
  } catch (err) {
    console.error('エラー:', err)
    return done({ status: 'failed', reason: `その日の記事・鍵を確かめられませんでした：${errorMessage(err)}` })
  }
  if (!lock.ok) {
    console.log(`見送り: ${lock.reason}`)
    return done({ status: 'skipped', reason: lock.reason })
  }

  const attempts: Attempt[] = []
  let replenish: ReplenishOutcome | undefined
  let saving = false // save は、どの結果でも自分で鍵を返す
  // 1回の呼び出しは、実行の持ち時間の残りで打ち切る
  const write =
    opts.write ??
    ((t: Topic) =>
      generatePost(t, opts.client, {
        timeoutMs: budget - (now() - started),
        onCall: (c) => calls.push(c),
        onFallback: (f) => fallbacks.push(f),
      }))
  try {
    const posts = await store.listExistingPosts()
    const existingSlugs = posts.map((p) => p.slug)
    console.log(`既存記事: ${existingSlugs.length}件`)
    const avoid = [...(opts.avoidTopics ?? [])]
    let longest = 0

    for (let n = 1; n <= MAX_TOPIC_ATTEMPTS; n++) {
      if (n > 1) {
        const elapsed = now() - started
        if (elapsed + 1.3 * longest + 60_000 >= budget) {
          console.log(`次の題材は試さない（経過 ${Math.round(elapsed / 1000)} 秒・いちばん長い試み ${Math.round(longest / 1000)} 秒）`)
          break
        }
      }
      let autoTopics = opts.topics ? await opts.topics.list() : []
      let topic = pickTopic(existingSlugs, autoTopics, avoid, today)
      deferredTitles = seasonDeferredTopics(existingSlugs, autoTopics, today).map((t) => t.title)
      if (!topic && opts.topics && !replenish) {
        // 題材が無い → その場で1回だけ補充する（記録は blog/runs/<日付>/<時刻>-topics-<結果>.json）。記事を書く時間は残す
        replenish = await opts.topics.replenish({
          posts,
          avoid,
          trigger: 'post-run',
          maxCalls: 1,
          threshold: TOPIC_THRESHOLD,
          timeoutMs: Math.min(TOPIC_INLINE_BUDGET_MS, budget - (now() - started) - WRITE_RESERVE_MS),
        })
        autoTopics = await opts.topics.list()
        topic = pickTopic(existingSlugs, autoTopics, avoid, today)
        deferredTitles = seasonDeferredTopics(existingSlugs, autoTopics, today).map((t) => t.title)
      }
      if (!topic) {
        if (attempts.length === 0) {
          await store.release(lock.ref)
          return done({
            status: 'failed',
            reason: `使える題材がありません${replenish ? `（その場の補充：${replenish.status}${replenish.reason ? `・${replenish.reason}` : ''}）` : ''}`,
            replenish,
          })
        }
        break
      }
      const source = autoTopics.some((t) => t.slug === topic!.slug) ? 'auto' : 'static'
      console.log(`生成トピック（${n} 本目・${source}）: ${topic.title} (${topic.slug})`)
      const t0 = now()
      const callsBefore = calls.length
      // この試みで答えたモデルと費用（記録用）
      const spent = () => {
        const mine = calls.slice(callsBefore)
        return mine.length ? { model: mine[mine.length - 1].model, costUsd: sumCost(mine) } : {}
      }
      let body: string | undefined
      try {
        console.log('Claude API で記事を生成中...')
        body = await write(topic)
        console.log(`生成完了: ${body.length}文字`)
        if (body.length < MIN_ARTICLE_CHARS) throw new Error(`本文が短すぎます（${body.length} 文字。${MIN_ARTICLE_CHARS} 文字以上）`)
      } catch (err) {
        const ms = now() - t0
        longest = Math.max(longest, ms)
        attempts.push({
          topicId: topicIdOf(topic.slug),
          title: topic.title,
          source,
          ok: false,
          reason: errorMessage(err),
          ms,
          ...(body ? { article: body, chars: body.length } : {}),
          ...spent(),
        })
        avoid.push(topic.slug)
        console.error(`題材「${topic.title}」は失敗:`, errorMessage(err))
        continue
      }
      const ms = now() - t0
      attempts.push({ topicId: topicIdOf(topic.slug), title: topic.title, source, ok: true, chars: body.length, ms, ...spent() })

      const meta = { title: topic.title, topicId: topicIdOf(topic.slug), category: topic.category, chars: body.length }
      if (dryRun) {
        await store.release(lock.ref)
        return done({ status: 'dry-run', slug: topic.slug, ...meta, file: buildPostFile(topic, body, today), attempts, replenish })
      }
      saving = true
      const saved = await store.save(lock.ref, { today, topic, body })
      console.log(`✓ 記事を保存しました: ${saved.path}`)
      return done({ status: 'published', slug: saved.slug, path: saved.path, ...meta, attempts, replenish })
    }

    // どの題材も公開できなかった（失敗した原稿は記録にだけ残す。公開も下書きもしない）
    await store.release(lock.ref)
    const last = attempts.at(-1)
    return done({
      status: 'failed',
      reason: `${attempts.length} 本の題材を試しましたが、公開できる記事になりませんでした（最後：${last?.reason ?? '不明'}）`,
      ...(last ? { title: last.title, topicId: last.topicId } : {}),
      attempts,
      replenish,
    })
  } catch (err) {
    if (!saving) await store.release(lock.ref).catch(() => {})
    console.error('エラー:', err)
    const last = attempts.at(-1)
    return done({
      status: 'failed',
      reason: errorMessage(err),
      ...(last ? { title: last.title, topicId: last.topicId } : {}),
      attempts,
      replenish,
    })
  }
}
