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
 *
 * 2026-12-16（サイト全体の見直し。依頼「十分な品質を確保できない場合は…公開しない仕組み」「料金や営業時間を AI が勝手に変更しない仕組み」）：
 *   - 手の題材を 32 本 → 4 本に（同じ疑問の記事が並んでいたものを固定ページにまとめた。TOPICS の注釈）
 *   - 記事のプロンプトを書き直した：法律・広告の決まり（docs/content-rules.md）、料金表などの事実（factSheet）、題材に合う内部リンク
 *   - 公開の前の検査（articleProblems：文章の決まり・料金・電話番号・リンク）。落ちたら同じモデルで1回だけ直させ（revisePost）、
 *     それでも落ちたら公開しない（別の題材を試す。下書きにも置かない＝2026-12-07 の依頼のまま）
 *   - 題名・キーワードが文章の決まりに合わない題材は、選ばない・数えない（topicPassesGuard）
 *   - モデル・effort・max_tokens・安全網は変えていない。直させた回は API を1回多く使う（記事1本で約 $0.04 増える目安）
 */
import Anthropic from '@anthropic-ai/sdk'
import matter from 'gray-matter'
import { inSeason, seasonOf } from './season-guard'
import { callClaude, sumCost, sumUsage, type ClaudeCallLog, type ClaudeUsage, type ModelFallback } from './claude'
import { checkText, errorsOf, unknownPrices, wrongHours } from '@/lib/content-guard'
import { pillarLinksFor } from '@/lib/pillar-links'
import { ACUPUNCTURE_SCHEDULE, PHONE, SHOP_INFO, SITE_URL } from '@/lib/constants'
import { COURSES, NOMINATION_FEE, yen } from '@/data/menu'
import { SITE_ROUTES } from '@/data/site-routes'
import { REDIRECTED_BLOG_SLUGS } from '@/lib/redirected-slugs'
import { DICE_THRESHOLD, mostSimilar } from './similarity'
import { PLAN_TOPICS, type PlanTopic } from './plan'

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

/**
 * 書き手と題材づくりが頼る店の事実（2026-12-16 から lib/constants.ts の値を使う。ここで事実を書き換えない）。
 * 前は business に「マッサージ」が入っていた（国家資格の名前。無資格のもみほぐしの店は使えない）。url は使っていない古い URL だった
 */
export const SITE = {
  name: SHOP_INFO.name,
  url: SITE_URL,
  area: '君津市杢師（木更津市・袖ケ浦市・富津市からも車で来やすい）',
  business: 'もみほぐし・ヘッドケア・足つぼのリラクゼーションと、はり師・きゅう師が担当する鍼灸',
  hours: SHOP_INFO.hours,
  access: '千葉県君津市杢師3-20-10 / 君津駅から車で約5分 / 無料駐車場あり',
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

/**
 * 手で選んだ題材。2026-12-16 に、もとの 32 本のうち 28 本を外した：同じ題名の記事が何本も並び（161 本中 32 種類）、
 * その疑問は固定ページ（メニュー・場面・部位・ガイド・エリア）がまとめて受け持つことにした（記事は data/redirects.json で固定ページへ 301）。
 * 外した題材を残すと、content/blog から記事を消したので「未使用」に戻り、同じ題材でまた書いてしまう。
 * 残した 4 本は記事が content/blog にある（＝使用済み。選ばれない）。題名・キーワードは書き直した記事に合わせた。
 * これからの題材は自動の題材（lib/autopost/topics.ts）だけ
 */
export const TOPICS: Topic[] = [
  {
    title: '初めてのリラクゼーションサロン選び：予約の前に確かめたい5つのこと',
    slug: 'first-relaxation-salon-guide',
    category: 'beginner',
    tags: ['初めて リラクゼーション', 'サロン選び', 'もみほぐし 初めて', '初心者'],
  },
  {
    title: '体のメンテナンスを習慣にするコツ：毎日の小さなケアと、もみほぐしの時間の入れ方',
    slug: 'body-maintenance-routine',
    category: 'lifestyle',
    tags: ['身体メンテナンス', 'ルーティン', 'セルフケア', 'もみほぐし 通い方'],
  },
  {
    title: '季節の変わり目の過ごし方：寒暖差のある時期の服装・お風呂・ほぐしの時間',
    slug: 'seasonal-change-body-care',
    category: 'lifestyle',
    tags: ['季節の変わり目', '寒暖差 過ごし方', 'リラクゼーション', 'もみほぐし 季節'],
  },
  {
    title: '子育て中のママ・パパへ：抱っこや寝かしつけの合間に、もみほぐしの時間をつくるコツ',
    slug: 'parenting-fatigue-relax',
    category: 'care',
    tags: ['子育て中 リラクゼーション', 'ママ パパ 自分の時間', '君津 もみほぐし', '夜 もみほぐし'],
  },
]

// ─── ヘルパー ──────────────────────────────────────────────────────────────────

export type PickOptions = {
  /** 既にある記事の題名（似すぎる題材は選ばない。runDailyPost が渡す） */
  existingTitles?: string[]
  /** 計画の題材（既定は lib/autopost/plan.ts の PLAN_TOPICS。試験で差し替える） */
  plan?: PlanTopic[]
}

/** 計画の題材のうち、その日から選べるもの（notBefore を過ぎたもの） */
const planReady = (plan: PlanTopic[], today: string) => plan.filter((t) => t.notBefore <= today)

/**
 * 題材を選ぶ。手の題材（TOPICS）で未使用のものを先に（選び方はもとのまま：記事の少ないカテゴリから）、
 * 次に計画の題材（PLAN_TOPICS。notBefore の日から、上から順に。2026-12-16 から）、
 * 無ければ自動の題材で未使用のものを古い順に。avoid（その日に失敗した題材）は選ばない。何も無ければ null。
 * どれも、転送元の slug（書いても表示されない）と、既にある記事の題名に似すぎる題材（Dice 0.50 以上）は選ばない（2026-12-16）
 */
export function pickTopic(
  existingSlugs: string[],
  autoTopics: AutoTopic[] = [],
  avoid: string[] = [],
  today: string = todayStr(),
  opts: PickOptions = {},
): Topic | null {
  const skip = new Set(avoid)
  const titles = opts.existingTitles ?? []
  const usable = (t: Topic) =>
    !existingSlugs.includes(t.slug) &&
    !skip.has(t.slug) &&
    !REDIRECTED_BLOG_SLUGS.has(t.slug) &&
    // 季節が合わない題材は、その日は選ばない（使わないことにはしない。季節が来たら選ぶ。古い順の中の位置もそのまま）
    topicInSeason(t, today) &&
    // 題名・キーワードが文章の決まりに合わない題材（症状の名前・「マッサージ」など）は選ばない（2026-12-16）
    topicPassesGuard(t) &&
    mostSimilar(t.title, titles).d < DICE_THRESHOLD
  const available = TOPICS.filter(usable)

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

  // 計画の題材（notBefore を過ぎたものを上から順に）
  const planned = planReady(opts.plan ?? PLAN_TOPICS, today).find(usable)
  if (planned) return planned

  // 手の題材・計画の題材が無ければ、自動の題材を古い順に（2026-12-07 までは、ここで手の題材をランダムに選び直して slug に日付を付けていた）
  const next = autoTopics
    .map((t, i) => ({ t, i }))
    .sort((a, b) => a.t.createdAt.localeCompare(b.t.createdAt) || a.i - b.i)
    .find(({ t }) => usable(t))
  return next ? next.t : null
}

/**
 * 題名・キーワードが文章の決まり（lib/content-guard.ts の error）に合う題材か。2026-12-16 から：
 * 前に作って Blob に置いた自動の題材には「肩こり」「疲労回復」などを含むものがあり、書いても公開前の検査で毎日落ちて費用だけかかる。
 * 合わない題材は選ばない・数えない（消しはしない。ファイルには残る）
 */
export const topicPassesGuard = (t: { title: string; tags: string[] }) => errorsOf(checkText([t.title, ...t.tags].join('\n'))).length === 0

/** 題名と検索語から読んだ季節（季節の語・地名などの除外は season-guard.ts） */
export const topicSeason = (t: { title: string; tags: string[] }) => seasonOf([t.title, ...t.tags].join(' '))

/** その日に記事にしてよい題材か（季節の語が無ければいつでも）。2026-12-07 夜の第4回から */
export const topicInSeason = (t: { title: string; tags: string[] }, today: string) => inSeason(topicSeason(t).months, today)

/** 使っていないが、今日は季節が合わなくて選ばれない題材（実行の記録・点検用。計画の題材は notBefore を過ぎたものだけ） */
export function seasonDeferredTopics(
  existingSlugs: string[],
  autoTopics: AutoTopic[],
  today: string = todayStr(),
  plan: PlanTopic[] = PLAN_TOPICS,
): Topic[] {
  const used = new Set(existingSlugs)
  return [...TOPICS, ...planReady(plan, today), ...autoTopics].filter((t) => !used.has(t.slug) && !topicInSeason(t, today))
}

/** 使っていない題材の数（手の題材＋その日から選べる計画の題材＋自動の題材。題材の補充の目安） */
export function countUnusedTopics(
  existingSlugs: string[],
  autoTopics: AutoTopic[],
  today: string = todayStr(),
  plan: PlanTopic[] = PLAN_TOPICS,
): number {
  const used = new Set(existingSlugs)
  // 今日選べるものだけ数える（季節の外の題材で埋まって補充が止まらないように）。転送元の slug は書いても表示されないので数えない
  const ok = (t: { title: string; tags: string[]; slug: string }) =>
    !used.has(t.slug) && !REDIRECTED_BLOG_SLUGS.has(t.slug) && topicInSeason(t, today) && topicPassesGuard(t)
  return TOPICS.filter(ok).length + planReady(plan, today).filter(ok).length + autoTopics.filter(ok).length
}

export function todayStr(): string {
  const now = new Date()
  // JST (UTC+9)
  const jst = new Date(now.getTime() + 9 * 60 * 60 * 1000)
  return jst.toISOString().slice(0, 10)
}

// ─── 記事生成 ─────────────────────────────────────────────────────────────────

/**
 * 書き手に渡す店の事実（料金・時間・場所・予約の方法）。data/menu.ts と lib/constants.ts からだけ作る。
 * 記事の中の料金・電話番号は、公開の前に articleProblems がこの元の値と照らす（AI が料金・営業時間を書き換えない仕組み）
 */
export function factSheet(): string {
  const main = COURSES.filter((c) => ['body', 'headset', 'footset', 'head', 'foot'].includes(c.category))
  const schedule = ACUPUNCTURE_SCHEDULE.map((s) => `${s.day} ${s.time}`).join('・')
  return [
    `- 店名：${SITE.name}`,
    `- 場所：${SHOP_INFO.address}（${SHOP_INFO.station}。${SHOP_INFO.interchange}）`,
    `- 駐車場：${SHOP_INFO.parkingDetail}`,
    `- 営業時間：${SHOP_INFO.hours}。空いていれば当日のご予約もできる`,
    `- 電話：${PHONE}`,
    '- 予約：公式WEB予約・ホットペッパービューティー・電話。鍼灸・美容鍼は公式WEB予約と電話のみ。LINE の予約は無い',
    `- ベッド：${SHOP_INFO.beds}台。2名以上で同じ時間を希望するときは、予約の前に電話で確認してもらう`,
    `- お支払い：${SHOP_INFO.payment.join('・')}`,
    '- 着替え・ドリンクを用意している。女性スタッフが在籍',
    `- 指名料：${yen(NOMINATION_FEE)}`,
    `- 鍼灸・美容鍼：国家資格（はり師・きゅう師）を持つスタッフ「なお」が鍼を行う。担当日は ${schedule}`,
    '- 料金（税込）：',
    ...main.map((c) => `  - ${c.name}${c.breakdown ? `（${c.breakdown}）` : ''}：${yen(c.price)}${c.condition ? `（${c.condition}）` : ''}`),
  ].join('\n')
}

/**
 * 記事のプロンプト。2026-12-16 に書き直した（それまでは 2026-12-07 の形のまま）：
 * - 法律・広告の決まり（docs/content-rules.md）を明記：「マッサージ」・症状の名前・体のしくみ・効果・最上級・作った声を書かない
 * - 事実は factSheet() だけ（料金表を渡す。表に無い数字は書かない）
 * - 内部リンクは、題材に関係する固定ページ（lib/pillar-links.ts）だけ
 */
export function writerPrompt(topic: Topic): { systemPrompt: string; userPrompt: string } {
  const links = [...pillarLinksFor({ title: topic.title, tags: topic.tags }, 5), { href: '/reservation', label: 'ご予約の方法' }]
  const systemPrompt = `あなたは${SITE.name}（${SITE.area}）のブログを書く担当です。お店は、${SITE.business}の店です。

# お店の事実（ここにあること以外の事実・数字は書かない。わからないことは書かない）
${factSheet()}

# 書き方
- 日本語で、1,800〜3,000文字。導入 → 本文（## と ### で2〜4章）→ まとめ の順にする
- 読む人の場面（仕事帰り・休日・家事や育児の合間など）を具体的に思い浮かべて書く
- 一文は60文字くらいまで。型どおりの言い回し（「いかがでしたか」「〜について解説します」など）は使わない
- 本文の先頭に # の題名は書かない。Markdown の本文だけを出す（前付け・コードブロックで囲まない）

# 書いてはいけないこと（法律と広告の決まり。1つでもあると公開しない）
- 「マッサージ」という言葉（国家資格の名前）。「もみほぐし」「ほぐす」「リラクゼーション」と書く
- 症状・病気の名前（肩こり・首こり・腰痛・頭痛・眼精疲労・不眠・冷え性・むくみ・自律神経・慢性・ゆがみ・矯正 など）。
  「肩・首まわり」「腰・背中まわり」「目元」など体の部位と、「デスクワークのあと」など場面で書く
- 体のしくみや結果（血行・血流・老廃物・代謝・リンパの流れ・疲労回復・疲れが取れる・楽になる・軽くなる・体を整える）
- 効果・効く・改善・解消・治る・治療・予防・診断・症状・患者 などの医療の言葉
- No.1・最安・人気・満足度・絶対・必ず・安心安全・痛くない・確かな技術
- お客様の声・感想・口コミ・「〜という方が多い」など、作った体験や評判
- 上の事実に無い料金・時間・割引・キャンペーン・期限、LINE での予約
- 鍼灸・美容鍼の効果や見た目の変化（小顔・リフトアップ・ハリ など）

# 内部リンク
- 本文の中で、次のページへ 2〜4 か所、Markdown のリンク（[文言](/パス)）で自然につなぐ。ここに無い URL・外のサイトへのリンクは書かない
${links.map((l) => `  - ${l.href}（${l.label}）`).join('\n')}
- まとめの最後に、ご予約の方法（/reservation）へ、押し売りにならない一文でつなぐ`

  const intent = 'searchIntent' in topic && typeof topic.searchIntent === 'string' ? `\n検索する人が知りたいこと：${topic.searchIntent}` : ''
  const userPrompt = `次の題材で、ブログの記事を書いてください。

題材：${topic.title}
検索する人が使う言葉：${topic.tags.join('・')}${intent}

本文だけを出してください。`

  return { systemPrompt, userPrompt }
}

/** 内部リンクに使ってよいパス（固定ページ。転送元・消したページは入らない） */
const ALLOWED_LINK_PATHS = new Set(SITE_ROUTES.map((r) => r.path))

/**
 * 公開の前の検査（2026-12-16 から）。直すところを日本語の文で返す（空なら公開してよい）。
 * - 文章の決まり（lib/content-guard.ts の error）
 * - 料金：¥・円の 1,000 以上の金額が data/menu.ts の料金・指名料に無い
 * - 電話番号：店の番号と違う番号
 * - リンク：外のサイト、またはサイトに無いページ（転送元を含む）
 */
/** Markdown のリンク（[文字](行き先 "題") の題・<行き先> の形も読む） */
const MD_LINK = /\]\(\s*<?([^)\s>]+)>?(?:\s+(?:"[^"]*"|'[^']*'|\([^)]*\)))?\s*\)/g

/**
 * 公開の前の検査。本文に加えて topic を渡すと、サイトが記事を出すかを決める検査（lib/blog.ts の failsContentGuard：
 * 題名・説明・タグ・本文）と同じものを、保存する形（説明は descriptionOf）で通す。
 * 2026-12-16（レビュー）：本文だけを見ていたので、説明（最初の段落を 120 文字で切ったもの）が「…効果」で終わると、
 * 公開したのにサイトでは出ない（404）記事ができた。URL の書き方・電話番号の「‐」・「1万円」なども見るようにした
 */
export function articleProblems(body: string, topic?: Pick<Topic, 'title' | 'tags'>): string[] {
  const problems: string[] = []
  const nfkc = body.normalize('NFKC')
  for (const h of errorsOf(checkText(body))) problems.push(`「${h.match}」を使わない（${h.note}）`)
  if (topic) {
    const meta = [topic.title, descriptionOf(body), topic.tags.join(' ')].join('\n')
    for (const h of errorsOf(checkText(meta))) {
      problems.push(`記事の説明（本文の最初の段落の先頭 120 文字）・題名・タグに「${h.match}」がある。最初の段落を短く言い切る（${h.note}）`)
    }
  }
  for (const p of unknownPrices(nfkc)) problems.push(`料金表に無い金額「${p.text}」を消す（料金は渡した表のとおりに）`)
  for (const h of wrongHours(body)) problems.push(`店の営業時間と違う「${h.text}」を直す（営業時間は渡した事実のとおりに）`)
  // 電話番号：「‐」「－」などのハイフンの仲間も「-」として読む。ハイフンの無い番号も見る
  const phoneText = nfkc.replace(/(\d)\s*[‐‑‒–—―−ｰ－]\s*(?=\d)/g, '$1-')
  for (const m of phoneText.matchAll(/(?<!\d)0\d{1,4}-\d{1,4}-\d{3,4}(?!\d)|(?<![\d-])0\d{9,10}(?![\d-])/g)) {
    if (m[0] !== PHONE && m[0] !== PHONE.replace(/-/g, '')) problems.push(`店の電話番号（${PHONE}）と違う番号「${m[0]}」を消す`)
  }
  for (const m of body.matchAll(MD_LINK)) {
    const href = m[1]
    if (/^[a-z]+:/i.test(href) || href.startsWith('//')) problems.push(`外のサイトへのリンク「${href}」を消す`)
    else if (!ALLOWED_LINK_PATHS.has(href.split(/[?#]/)[0])) problems.push(`サイトに無いページへのリンク「${href}」を、渡したリンクの中のページに直すか消す`)
  }
  // リンクの形でない URL（表示のときに自動でリンクになる）
  for (const m of body.replace(MD_LINK, '](x)').matchAll(/https?:\/\/[^\s)）」』]+|www\.[a-z0-9-]+\.[^\s)）」』]+/gi)) {
    problems.push(`URL「${m[0]}」をそのまま書かない（外のサイトへのリンクは入れない）`)
  }
  return [...new Set(problems)]
}

/** 検査に落ちた記事を、1回だけ直させる依頼の文 */
export function revisePrompt(body: string, problems: string[]): string {
  return `次の記事には、お店の決まりに合わないところがあります。下の「直すところ」だけを直した記事の本文を出してください。
ほかのところは変えないでください。本文だけを出してください。

# 直すところ
${problems.map((p) => `- ${p}`).join('\n')}

# 記事
${body}`
}

/** 1回だけ直させる（書くときと同じモデル・同じ設定。安全網も同じ） */
export async function revisePost(
  topic: Topic,
  body: string,
  problems: string[],
  client: Anthropic = new Anthropic(),
  opts: WriteOptions = {},
): Promise<string> {
  const { systemPrompt } = writerPrompt(topic)
  const messages = [{ role: 'user' as const, content: revisePrompt(body, problems) }]
  const r = await callClaude(client, {
    step: 'revise',
    body: {
      model: MODEL,
      max_tokens: WRITER_MAX_TOKENS,
      system: systemPrompt,
      messages,
      thinking: { type: 'between_tools' },
      output_config: { effort: WRITER_EFFORT },
    },
    stream: false,
    previous: { model: PREVIOUS_MODEL, max_tokens: PREVIOUS_MAX_TOKENS, messages, system: systemPrompt },
    deadlineMs: opts.timeoutMs === undefined ? undefined : Date.now() + opts.timeoutMs,
    onCall: opts.onCall,
    onFallback: opts.onFallback,
  })
  return r.text.trim()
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
/**
 * 記事の説明（description）：本文の最初の段落（リンク・強調の記号は外す。2026-12-16：本文にリンクを入れるようにしたため）。
 * 120 文字を超えるときは、120 文字の中の最後の文の終わり（。！？）で切る（文の途中で切ると、「〜効果をうたうものではありません」の
 * 「効果」だけが残るなど、意味が変わるため。2026-12-16 レビュー）。40 文字より前にしか文の終わりが無いときは 120 文字で切る
 */
export function descriptionOf(body: string): string {
  const first = body
    .split('\n')
    .filter((line) => line.trim() && !line.startsWith('#'))
    .slice(0, 1)
    .join('')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`]/g, '')
    .trim()
  if (first.length <= 120) return first
  const cut = first.slice(0, 120)
  const end = Math.max(cut.lastIndexOf('。'), cut.lastIndexOf('！'), cut.lastIndexOf('？'))
  return end >= 40 ? cut.slice(0, end + 1) : cut
}

export function buildPostFile(topic: Topic, body: string, today: string): string {
  return matter.stringify(body, {
    title: topic.title,
    slug: topic.slug,
    description: descriptionOf(body),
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
  /** 試験用（検査に落ちた記事を直す関数の差し替え） */
  revise?: (topic: Topic, body: string, problems: string[]) => Promise<string>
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
  const revise =
    opts.revise ??
    ((t: Topic, body: string, problems: string[]) =>
      revisePost(t, body, problems, opts.client, {
        timeoutMs: budget - (now() - started),
        onCall: (c) => calls.push(c),
        onFallback: (f) => fallbacks.push(f),
      }))
  try {
    const posts = await store.listExistingPosts()
    const existingSlugs = posts.map((p) => p.slug)
    // 既にある記事の題名（似すぎる題材は選ばない。2026-12-16）
    const existingTitles = posts.map((p) => p.title)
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
      let topic = pickTopic(existingSlugs, autoTopics, avoid, today, { existingTitles })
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
        topic = pickTopic(existingSlugs, autoTopics, avoid, today, { existingTitles })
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
        // 公開の前の検査（文章の決まり・料金・電話番号・リンク）。落ちたら1回だけ直させ、それでも落ちたら公開しない（2026-12-16）
        let problems = articleProblems(body, topic)
        if (problems.length) {
          console.log(`公開前の検査：${problems.length} 件 → 1回だけ直させる`)
          body = await revise(topic, body, problems)
          problems = articleProblems(body, topic)
          if (body.length < MIN_ARTICLE_CHARS) throw new Error(`直した本文が短すぎます（${body.length} 文字）`)
          if (problems.length) throw new Error(`公開前の検査に通りませんでした（${problems.length} 件：${problems.slice(0, 4).join(' ／ ')}）`)
        }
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
