import { randomUUID } from 'node:crypto'
import Anthropic from '@anthropic-ai/sdk'
import { CATEGORY_NAMES } from '@/lib/blog'
import { NAV_ITEMS } from '@/lib/constants'
import { LOCKS_PREFIX, RUNS_PREFIX, parseRunPath, runPath, type BlobOps } from './blob'
import { ClaudeStopError, callClaude, sumCost, type ClaudeCallLog, type ModelFallback } from './claude'
import { SITE_FAQS, SITE_PAGES } from './site-pages'
import { checkText, errorsOf } from '@/lib/content-guard'
import {
  SITE,
  TOPICS,
  TOPIC_THRESHOLD,
  countUnusedTopics,
  todayStr,
  topicSeason,
  type AutoTopic,
  type PostMeta,
  type ReplenishOutcome,
  type TopicSource,
} from './generate'
import { fitsUseWindow, seasonPromptLine, useWindowMonths } from './season-guard'
import { PLAN_TOPICS, type PlanTopic } from './plan'
import { CONSOLIDATED_TOPICS } from './consolidated'
import { REDIRECTED_BLOG_SLUGS } from '@/lib/redirected-slugs'

/**
 * 題材を自動で作る（2026-12-07 夕から。依頼者の指示「補充しなくても全てのページ完全自動で投稿されるようにして」）。
 *
 * 手で選んだ題材（lib/autopost/generate.ts の TOPICS・32 本）はこの日までに使い切っていた。人が題材を足さなくても毎日書けるように、
 * Claude（2026-12-07 夜までは記事と同じ claude-sonnet-4-6、いまは下の TOPIC_MODEL）に題材の候補を 16 件出させ、機械の検査に通ったものだけを
 * Vercel Blob の blog/state/topics-auto.json に足す（足すだけで消さない。書き込みは鍵 blog/locks/topics.json を持っている間だけ）。
 *   - いつ：毎朝 8:10（日本時間）の Cron（/api/cron/daily-post?slot=topics）。使っていない題材が 30 本より少なければ補充（API は 2 回まで）、
 *     30 本以上なら API を呼ばずに見送り。記事を書く回で題材が1本も無ければ、その場で1回だけ補充する
 *   - 何を渡すか：書き手が使う事実（SITE と書き手のプロンプトにある「当日予約OK」）、手の題材、自動の題材、既にある記事の題名・キーワード、
 *     その日に失敗した題材、使わないことにした題材（RETIRED_AUTO_TOPICS）、固定ページの全部（lib/autopost/site-pages.ts。
 *     2026-12-16 から 46 ページ。その疑問・検索意図はページが受け持つ）、今日の日付と季節、
 *     90 日の計画の題材（./plan.ts）と、固定ページにまとめた元の手の題材（./consolidated.ts）（2026-12-16 から。どちらも同じ・似た題材にしない）、
 *     固定ページの中のよくある質問（site-pages.ts の SITE_FAQS・約 190 問。2026-12-16 から。言い換えの重なりは題名の似かたでは拾えないため。pageFaqLines）
 *   - 検査（落ちた候補は理由つきで実行の記録 blog/runs/<日付>/<時刻>-topics-<結果>.json に残す）：
 *     形（題名・slug・カテゴリ・キーワード・事実・検索意図）／slug が英小文字とハイフンだけで、既にある記事・題材と重ならない／
 *     カテゴリがサイトのもの／禁止の言葉（書き手のプロンプトの禁止表現と同じ系統＋料金・キャンペーン・日付・医療の言葉）／
 *     題名とキーワードの数字が事実の中にある／factsUsed が FACTS の id か事実の文からそのまま抜き出した語句／
 *     主キーワード（tags[0]）がサイトの主要キーワード（トップ・地域・症状のページが受け持つ語）と同じでない・
 *     地域・シーン・ガイドのページの語（木更津・当日・駐車・料金・〜分・女性 など。PAGE_OWNED_WORDS）を含まない／
 *     題名がほかの題名（手の題材・自動の題材・記事・固定ページ）と似すぎない（文字の2-gram の Dice 係数。手の題材どうしの最大が 0.549
 *     （ブランド名を除いて測定。除かないと 0.553）なので、しきい値は min(0.549+0.05, 0.5) = 0.50）／傾向・人気などの主張の言葉が無い
 *   - 1回目（2026-12-07 18:26・31 件）を人が読み、固定ページなどと同じ疑問の 15 件を RETIRED_AUTO_TOPICS で外した（ファイルには残す）
 *   - 2回目（18:41）は 32 件中 31 件が「事実に無い factsUsed」で落ちた：題材の slug・ページの URL を factsUsed に書いていた
 *     （その多くは元にしたページ・題材と同じ疑問だった）→ factsUsed の書き方をプロンプトで明示し、まだ無い切り口の例を足した
 *
 * 2026-12-07 夜（依頼者の指示「他にも費用が無駄にかさんでるサイトは安く抑えれるようにして　なるべくクオリティを落とさずに」）：
 *   - 候補を出すモデルを Sonnet 4.6 → Haiku 5.5 に（料金は入力 $3→$0.10・出力 $15→$0.50 / 100 万トークン）。その代わり考えてから答える
 *     （adaptive thinking・effort high）。考える分の出力が増えるので max_tokens 64000・ストリーミング。プロンプト・検査・件数（16 件・
 *     API は 2 回まで）は変えていない。応答が max_tokens で切れたら、半分の 8 件で1回だけ頼み直す
 *   - 呼び出しは lib/autopost/claude.ts を通す（Haiku 5.5 が 400／404 で断ったら、その回だけ前の Sonnet 4.6・前の形でやり直し、
 *     modelFallback を記録に残す）。時間：Cron の回は 600 秒、記事の回の中の補充は最大 300 秒（記事を書く時間を残す）で打ち切る
 */

export const TOPICS_STATE_PATH = 'blog/state/topics-auto.json'
export const TOPICS_LOCK_PATH = `${LOCKS_PREFIX}topics.json`
/** 鍵がこれより古ければ、止まった実行の残りとみなす */
export const TOPICS_LOCK_STALE_MS = 15 * 60 * 1000
/** 1回に頼む候補の数（12〜20 の間） */
export const CANDIDATES_PER_CALL = 16
/** 題材の候補を出すモデル（2026-12-07 夜から。前は記事と同じ claude-sonnet-4-6） */
export const TOPIC_MODEL = 'claude-haiku-5-5'
/** 考える量（Haiku 5.5 の既定は medium。依頼者の「考える量を増やす」に合わせて high） */
export const TOPIC_EFFORT = 'high'
/** 題材の応答の上限（考える分を含む。ほかのサイトで Haiku 5.5・effort high・19 件の1回が 63,649 トークンを使った → 64000・ストリーミング。切れたら半分で頼み直す） */
export const TOPIC_MAX_TOKENS = 64000
/** 安全網で戻す前のモデルと上限（2026-12-07 夜までの依頼の形そのまま：ストリーミングなし・thinking も effort も付けない） */
export const PREVIOUS_TOPIC_MODEL = 'claude-sonnet-4-6'
export const PREVIOUS_TOPIC_MAX_TOKENS = 8000
/** Cron（slot=topics）での API の呼び出しの上限 */
export const MAX_TOPIC_CALLS = 2
/** Cron（slot=topics）の回の持ち時間（関数の上限 maxDuration 800 秒より短く） */
export const TOPIC_RUN_BUDGET_MS = 600_000
/** 残り時間がこれより短ければ、新しい呼び出しを始めない（Haiku 5.5・effort high の1回は 1〜3 分ほど） */
export const MIN_TOPIC_CALL_MS = 90_000

/** 題材が頼ってよい事実（書き手のプロンプトが使っているものだけ。新しい事実は足さない） */
export const FACTS: { id: string; text: string }[] = [
  { id: 'name', text: SITE.name },
  { id: 'area', text: SITE.area },
  { id: 'business', text: SITE.business },
  { id: 'hours', text: SITE.hours },
  { id: 'access', text: SITE.access },
  { id: 'same-day', text: '当日予約OK' },
]

/** 事実として引用してよい文（FACTS と、手で選んだ題材の題名・キーワード） */
const FACT_CORPUS = [...FACTS.map((f) => f.text), ...TOPICS.flatMap((t) => [t.title, ...t.tags])].join('\n')
const FACT_DIGITS = new Set(FACT_CORPUS.normalize('NFKC').match(/\d+/g) ?? [])

/** 題名・キーワード・検索意図に使わない言葉（書き手のプロンプトの禁止表現と同じ系統。題名は短いので言い換えも落とす） */
export const TOPIC_BANNED = [
  '治る', '治す', '治り', '治療', '治癒', '完治', '診断', '診察', '改善', '効く', '効果がある', '必ず', '絶対',
  '痛みがなくなる', '痛みが消', 'no.1', 'ナンバーワン', '日本一', '地域一', '一番', '最安', '最高', '保証',
  '医療', '病院', '病気', '疾患', 'リハビリ',
  '円', '%', '％', 'キャンペーン', 'クーポン', '割引', 'セール', '限定', 'イベント', '特典', '初回', '無料体験',
  // 事実に無い傾向・評判の主張（2026-12-07 夕の1回目に「鍼灸を取り入れる人が増える理由」が出た）
  '増えて', '増える', '人気', '話題', '注目', '流行',
]
/** 日付・年（題材は一年中読めるものだけ） */
const DATE_PATTERNS = [/(19|20)\d{2}/, /\d{1,2}\s*月(?!\d)/]

/**
 * サイトの主要キーワード（トップ・地域・症状・メニューのページが受け持つ）。記事の主キーワード（tags[0]）にしない。
 * app/layout.tsx の keywords と、ナビ（lib/constants.ts の NAV_ITEMS）の症状・メニューの名前に「君津」を付けたもの
 */
const SITE_KEYWORDS = [
  '君津 マッサージ', '君津 もみほぐし', '君津 リラクゼーション', '君津 肩こり', '君津 腰痛', '君津 足つぼ', '君津 ヘッドスパ',
  '君津 夜遅く マッサージ', '君津 当日予約', '木更津 もみほぐし', '木更津 マッサージ', '富津 マッサージ', '袖ケ浦 マッサージ',
]
type NavItem = { label: string; href: string; children?: readonly { label: string; href: string }[] }
const NAV: readonly NavItem[] = NAV_ITEMS as readonly NavItem[]
/** ナビの項目（症状・メニューの名前から、ページが受け持つ検索語を作る） */
const NAV_PAGES: { label: string; href: string }[] = NAV.flatMap((i) => [
  { label: i.label, href: i.href },
  ...(i.children ?? []).map((c) => ({ label: c.label, href: c.href })),
])
/**
 * 固定ページ（題材の候補を出すときに全部渡し、題名の似かたも比べる。この検索意図はページが受け持つ）。
 * 2026-12-07 夕の1回目の補充はナビの項目だけを渡していたため、ガイド（/guide/…）・シーン（/scene/…）の
 * ページと同じ疑問の題材が出た → lib/autopost/site-pages.ts の全ページを渡す（2026-12-16 に 76 → 46 ページ。
 * ページを足す・消す・題名を変えたら `npx tsx scripts/gen-site-pages.tsx` で作り直す）
 */
export const FIXED_PAGES: { label: string; href: string }[] = SITE_PAGES.map((p) => ({ label: p.title, href: p.href }))
const keywordKey = (s: string) =>
  s
    .normalize('NFKC')
    .toLowerCase()
    .split(/[\s・、,]+/)
    .filter(Boolean)
    .sort()
    .join(' ')
const OWNED_KEYWORDS = new Set(
  [
    ...SITE_KEYWORDS,
    ...NAV_PAGES.filter((p) => p.href.startsWith('/symptom/') || p.href.startsWith('/menu/')).map((p) => `君津 ${p.label}`),
  ].map(keywordKey),
)
/**
 * 主キーワード（tags[0]）に入っていたら落とす語（地域・シーン・ガイドのページが受け持つ）。2026-12-07 の本番の補充で
 * 「袖ケ浦 リラクゼーション」「当日 サロン 流れ」「もみほぐし 60分 90分 違い」のような、地域・当日予約・時間の選び方の
 * ページと同じ検索意図の候補が残ったため（言い換えなので題名の Dice では拾えない）
 */
export const PAGE_OWNED_WORDS =
  /千葉|木更津|袖ケ浦|袖ヶ浦|富津|市原|館山|南房総|安房|房総|鴨川|当日|駐車|深夜|夜遅|頻度|料金|\d+\s*分|男性|女性|シニア|高齢/

// ─── 題名の似かた（文字の 2-gram の Dice 係数。2026-12-16 に ./similarity.ts へ移した） ─────────────────────

export { dice, maxPairDice, normTitleForDice, DICE_THRESHOLD } from './similarity'
import { dice, DICE_THRESHOLD } from './similarity'

// ─── 候補の検査 ───────────────────────────────────────────────────────────────

/** 日本時間の日付（"YYYY-MM-DD"） */
const jstDay = (d: Date) => new Date(d.getTime() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10)

const addDaysJst = (d: string, n: number) => {
  const [y, m, day] = d.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, day + n)).toISOString().slice(0, 10)
}

/**
 * 今日作る題材が記事になりそうな期間（何日あと〜その 45 日あと）。1 日に 1 本使う。
 * opts が無いとき：今日選べる未使用の数の日数あとから（もとの見込み）。
 * opts があるとき：90 日の計画の題材（./plan.ts）を使う日は計画が先に使われるので、計画の外の未使用の題材（手の題材・自動の題材）を
 * 計画の無い日だけで使い終える日から数える（2026-12-16 レビュー：計画のあいだは自動の題材を 2 日に 1 本ほどしか使わず、
 * 毎日 1 本の見込みでは季節の題材が季節を外れて、補充が増えていた）
 */
export function windowFor(selectable: number, opts?: { today: string; used: Iterable<string>; plan?: readonly PlanTopic[] }) {
  const base = Math.max(0, selectable)
  if (!opts) return { from: base, to: base + 45 }
  const used = new Set(opts.used)
  const pending = (opts.plan ?? PLAN_TOPICS)
    .filter((t) => !used.has(t.slug))
    .map((t) => t.notBefore)
    .sort()
  // selectable には今日選べる計画の題材も入っているので、それを除いた数が「計画の外の、いま使える題材」
  let left = Math.max(0, base - pending.filter((d) => d <= opts.today).length)
  let day = 0
  let p = 0
  for (; day < 3650; day++) {
    if (p < pending.length && pending[p] <= addDaysJst(opts.today, day)) {
      p++ // この日は計画の題材を使う
      continue
    }
    if (left === 0) break // この日に、いま作る題材が初めて使われる
    left--
  }
  return { from: day, to: day + 45 }
}

export type Rejected = { title: string; slug: string; reasons: string[] }

const isStr = (v: unknown): v is string => typeof v === 'string'
const isStrArr = (v: unknown): v is string[] => Array.isArray(v) && v.every(isStr)

/**
 * 候補を機械で確かめる（並んだ順に。先に通った候補とも比べる）。通ったものは source: "auto" と createdAt を付けて返す
 */
export function validateCandidates(
  candidates: unknown[],
  ctx: {
    posts: PostMeta[]
    auto: AutoTopic[]
    now?: Date
    win?: { from?: number; to?: number }
    /** 90 日の計画の題材（既定は ./plan.ts の全部。試験で計画の題材そのものを確かめるときは [] を渡す） */
    plan?: readonly PlanTopic[]
  },
): { accepted: AutoTopic[]; rejected: Rejected[] } {
  const base = (ctx.now ?? new Date()).getTime()
  const categories = new Set(Object.keys(CATEGORY_NAMES))
  const plan = ctx.plan ?? PLAN_TOPICS
  const taken = new Set<string>([
    ...TOPICS.map((t) => t.slug),
    ...plan.map((t) => t.slug),
    ...CONSOLIDATED_TOPICS.map((t) => t.slug),
    ...ctx.auto.map((t) => t.slug),
    ...ctx.posts.map((p) => p.slug),
    ...ctx.posts.map((p) => p.slug.replace(/-\d{8}$/, '')),
  ])
  // 比べる題名：手の題材・計画の題材・固定ページにまとめた元の題材・自動の題材（使わないことにしたものも）・記事・固定ページ
  const titles = [
    ...new Set([
      ...TOPICS.map((t) => t.title),
      ...plan.map((t) => t.title),
      ...CONSOLIDATED_TOPICS.map((t) => t.title),
      ...ctx.auto.map((t) => t.title),
      ...ctx.posts.map((p) => p.title),
      ...SITE_PAGES.map((p) => p.title),
    ]),
  ]
  const factIds = new Set(FACTS.map((f) => f.id))
  const accepted: AutoTopic[] = []
  const rejected: Rejected[] = []

  candidates.forEach((raw, i) => {
    const c = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
    const reasons: string[] = []
    const title = isStr(c.title) ? c.title.trim() : ''
    const slug = isStr(c.slug) ? c.slug.trim() : ''
    const category = isStr(c.category) ? c.category.trim() : ''
    const tags = isStrArr(c.tags) ? c.tags.map((t) => t.trim()).filter(Boolean) : null
    const factsUsed = isStrArr(c.factsUsed) ? c.factsUsed.map((t) => t.trim()).filter(Boolean) : null
    const searchIntent = isStr(c.searchIntent) ? c.searchIntent.trim() : ''

    // 形
    if (title.length < 12 || title.length > 70) reasons.push(`題名の長さ（${title.length} 文字。12〜70）`)
    if (!/^[a-z0-9]+(?:-[a-z0-9]+){1,7}$/.test(slug) || slug.length > 60) reasons.push('slug の形（英小文字・数字・ハイフンで 2〜8 語・60 文字まで）')
    else if (/-\d+$/.test(slug)) reasons.push('slug の末尾が数字（日付・連番は付けない）')
    if (!categories.has(category)) reasons.push(`カテゴリ「${category}」はサイトに無い`)
    if (!tags || tags.length < 2 || tags.length > 6 || tags.some((t) => t.length > 30) || new Set(tags).size !== tags.length) {
      reasons.push('キーワード（2〜6 個・30 文字まで・重複なし）')
    }
    if (!factsUsed || factsUsed.length < 1 || factsUsed.length > 6) reasons.push('factsUsed（1〜6 個）')
    if (searchIntent.length < 8 || searchIntent.length > 150) reasons.push('searchIntent（8〜150 文字）')

    // slug の重なり
    if (slug && REDIRECTED_BLOG_SLUGS.has(slug)) reasons.push(`slug「${slug}」は固定ページへ転送している記事の URL（書いても表示されない）`)
    else if (slug && (taken.has(slug) || accepted.some((a) => a.slug === slug))) reasons.push(`slug「${slug}」は使用済み`)

    // 禁止の言葉・日付・数字
    const text = [title, ...(tags ?? []), searchIntent].join('\n').normalize('NFKC').toLowerCase()
    const banned = TOPIC_BANNED.filter((w) => text.includes(w.normalize('NFKC').toLowerCase()))
    if (banned.length) reasons.push(`禁止の言葉：${banned.join('・')}`)
    // 文章の決まり（サイト・記事と同じ lib/content-guard.ts。症状の名前・「マッサージ」など。2026-12-16）
    const guardHits = errorsOf(checkText([title, ...(tags ?? []), searchIntent].join('\n')))
    if (guardHits.length) reasons.push(`文章の決まりに合わない言葉：${[...new Set(guardHits.map((h) => h.match))].join('・')}`)
    if (DATE_PATTERNS.some((re) => re.test([title, ...(tags ?? [])].join(' ').normalize('NFKC')))) reasons.push('日付・年が入っている')
    const digits = ([title, ...(tags ?? [])].join(' ').normalize('NFKC').match(/\d+/g) ?? []).filter((d) => !FACT_DIGITS.has(d))
    if (digits.length) reasons.push(`事実に無い数字：${[...new Set(digits)].join('・')}`)

    // 事実
    const unknownFacts = (factsUsed ?? []).filter((f) => !factIds.has(f) && !(f.length >= 2 && FACT_CORPUS.includes(f)))
    if (unknownFacts.length) reasons.push(`事実に無い factsUsed：${unknownFacts.join('／')}`)

    // 固定ページの検索語
    if (tags && tags[0] && OWNED_KEYWORDS.has(keywordKey(tags[0]))) reasons.push(`主キーワード「${tags[0]}」は固定ページが受け持つ語`)
    const ownedWord = tags && tags[0] ? tags[0].normalize('NFKC').match(PAGE_OWNED_WORDS) : null
    if (ownedWord) reasons.push(`主キーワード「${tags![0]}」に地域・シーン・ガイドのページが受け持つ語「${ownedWord[0]}」`)

    // 季節：今日作る題材が記事になりそうな月（今日〜）に、題名・キーワードの季節が合わないものは落とす
    if (title) {
      const s = topicSeason({ title, tags: tags ?? [] })
      const today = jstDay(ctx.now ?? new Date())
      if (!fitsUseWindow(s.months, today, ctx.win)) {
        const w = useWindowMonths(today, ctx.win)
        reasons.push(`季節が合わない（${s.words.join('・')}：${s.months.join('・')}月。この題材は${w[0]}月〜${w[w.length - 1]}月ごろに記事になる）`)
      }
    }

    // 題名の似かた
    if (title) {
      let worst = { d: 0, t: '' }
      for (const t of [...titles, ...accepted.map((a) => a.title)]) {
        const d = dice(title, t)
        if (d > worst.d) worst = { d, t }
      }
      if (worst.d >= DICE_THRESHOLD) reasons.push(`題名が「${worst.t}」と似すぎ（${worst.d.toFixed(2)} ≥ ${DICE_THRESHOLD.toFixed(2)}）`)
    }

    if (reasons.length) {
      rejected.push({ title, slug, reasons })
      return
    }
    accepted.push({
      title,
      slug,
      category,
      tags: tags!,
      source: 'auto',
      createdAt: new Date(base + i).toISOString(),
      factsUsed: factsUsed!,
      searchIntent,
    })
  })
  return { accepted, rejected }
}

/**
 * 使わないことにした自動の題材（Blob のファイルには残す。選ばない・数えない。新しい候補との重なりの確かめには使う）。
 * 2026-12-07 夕の1回目の補充（31 件）を人が読み、固定ページ・手の題材・同じ回のほかの題材と同じ疑問に答えるものと、
 * 事実に無い主張を含むものを外した（1回目はナビの項目しか固定ページとして渡していなかった）。外したい題材が増えたらここに足す
 */
export const RETIRED_AUTO_TOPICS: Record<string, string> = {
  'dry-head-care-what-is-it': '/guide/head-care（ヘッドケアとは）・手の題材 kimitsu-head-spa-guide（ドライ式ヘッドケア）と同じ疑問',
  'reflexology-vs-foot-pressure-difference': '/guide/foot-reflexology（足つぼ・リフレクソロジーとは）と同じ疑問',
  'salon-visit-interval-how-to-decide': '/guide/frequency（通う頻度の目安）・手の題材 regular-momihogushi-benefits と同じ疑問',
  'car-access-salon-parking-tips': '/scene/parking（駐車場あり・車で行ける）と同じ疑問',
  'free-parking-salon-benefit-mindset': '/scene/parking と同じ疑問（同じ回の car-access-salon-parking-tips とも重なる）',
  'late-night-salon-checklist': '/scene/night（夜遅くまで営業・深夜）と同じ疑問',
  'kimitsu-futtsu-night-salon-howto': '/scene/night・/area/futtsu と同じ疑問',
  'same-day-booking-flow-tips': '/scene/same-day（当日予約）と同じ疑問',
  'mens-first-relaxation-salon-guide': '/scene/men（男性も通える）と同じ疑問',
  'shoulder-blade-tension-care': '/symptom/shoulder-blade（肩甲骨まわりの張り）と同じ疑問（題名の Dice 0.50）',
  'head-shoulder-foot-combo-thinking': '/menu/set・/guide/course-selection・手の題材のセットコース 2 本と同じ疑問',
  'beauty-acupuncture-vs-regular-acupuncture': '手の題材 beauty-acupuncture-guide（美容鍼とは）・/menu/beauty-acupuncture と同じ疑問',
  'momihogushi-and-acupuncture-combo': '同じ回の acupuncture-vs-momihogushi-guide（鍼灸ともみほぐしの違い・選び方）と重なる',
  'how-to-communicate-at-massage-salon': '同じ回の momihogushi-pressure-how-to-choose（強さ・圧の伝え方）と重なる',
  'winter-acupuncture-intro': '題名に事実の無い傾向の主張（寒い季節に鍼灸を取り入れる人が増える）',
  // 2回目（18:41）に足された1件
  'drive-to-salon-fatigue-care-mindset': '/area/kisarazu・/area/sodegaura・/scene/parking と同じ疑問（木更津・袖ケ浦から車で通う）',
  // 3回目（18:49・16 件）のうち、固定ページ・手の題材と同じ疑問、または事実に無い運用（施術の順番）に頼る 6 件
  'first-acupuncture-visit-preparation': '/first（ご来店の流れ）・/menu/acupuncture（初めてでも受けられますか）と同じ疑問',
  'acupuncture-session-sensation-guide': '/menu/acupuncture と同じ疑問（同じ回の first-acupuncture-visit-preparation とも重なる）・医療と誤解されやすい',
  'momihogushi-and-head-care-order': '/menu/set・手の題材 head-set-course-appeal と重なり、施術の順番を選べるかは事実に無い',
  '60min-vs-90min-session-decision-guide': '/guide/course-selection・手の題材 momihogushi-time-selection（時間の選び方）と同じ疑問',
  'sodegaura-kisarazu-weekend-salon-tips': '/area/sodegaura・/area/kisarazu・/scene/holiday と同じ疑問',
  'same-day-visit-flow-when-you-need-it': '/scene/same-day（当日予約）と同じ疑問（1回目の same-day-booking-flow-tips も外した）',
  // 4回目（2026-12-07 夜・Haiku 5.5 の1回目・16 件すべて機械の検査を通過）のうち、固定ページの中の質問（/first・/faq・
  // /guide/after-care。題名ではなく本文の FAQ なので機械の検査では見えない）と同じ疑問の 5 件と、季節が合わない 2 件
  'first-visit-clothing-and-belongings': '/first（何を着て行けばいいですか・来店のポイント・持ち物）・/faq（どんな服装で来ればいいですか）と同じ疑問',
  'talk-during-session-etiquette': '/first・/faq（施術中に話しかけてもいいですか？会話はしなくても大丈夫ですか？）と同じ疑問',
  'dozing-during-session-first-time': '/faq（施術中に眠ってしまっても大丈夫ですか？）・/first（眠ってしまっても問題ありません）と同じ疑問',
  'bathing-timing-around-visit': '/guide/after-care（施術後のお風呂・入浴のタイミングと注意点）と同じ疑問',
  'after-head-care-day-plan': '/guide/after-care（施術後の過ごし方）をヘッドケアに言い換えただけ',
  'rainy-season-body-heaviness': '季節が合わない（12/7 に作り、古い順では 1 月中旬に使う。梅雨の話題）',
  'summer-outdoor-neck-shoulder': '季節が合わない（12/7 に作り、古い順では 1 月中旬に使う。夏の日差しの話題）',
}
const RETIRED_SLUGS = new Set(Object.keys(RETIRED_AUTO_TOPICS))
export const isRetiredTopic = (slug: string) => RETIRED_SLUGS.has(slug)

/** 保存してある題材のうち、形の正しいものだけ（壊れた行は読み飛ばす。ファイルからは消さない） */
function asAutoTopic(v: unknown): AutoTopic | null {
  const t = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>
  if (!isStr(t.title) || !isStr(t.slug) || !isStr(t.category) || !isStrArr(t.tags) || !isStr(t.createdAt)) return null
  return {
    title: t.title,
    slug: t.slug,
    category: t.category,
    tags: t.tags,
    source: 'auto',
    createdAt: t.createdAt,
    factsUsed: isStrArr(t.factsUsed) ? t.factsUsed : [],
    searchIntent: isStr(t.searchIntent) ? t.searchIntent : '',
  }
}

// ─── プロンプト ───────────────────────────────────────────────────────────────

const CATEGORY_LIST = Object.entries(CATEGORY_NAMES)
  .map(([k, v]) => `${k}（${v}）`)
  .join('・')

function season(date: string): string {
  const m = Number(date.slice(5, 7))
  return m <= 2 || m === 12 ? '冬' : m <= 5 ? '春' : m <= 8 ? '夏' : '秋'
}

export const TOPIC_SCHEMA = {
  type: 'object',
  properties: {
    topics: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          slug: { type: 'string' },
          category: { type: 'string', enum: Object.keys(CATEGORY_NAMES) },
          tags: { type: 'array', items: { type: 'string' } },
          factsUsed: { type: 'array', items: { type: 'string' } },
          searchIntent: { type: 'string' },
        },
        required: ['title', 'slug', 'category', 'tags', 'factsUsed', 'searchIntent'],
        additionalProperties: false,
      },
    },
  },
  required: ['topics'],
  additionalProperties: false,
}

export function buildTopicPrompt(input: {
  posts: PostMeta[]
  auto: AutoTopic[]
  avoid: string[]
  today: string
  n: number
  retired?: { title: string; slug: string; reason: string }[]
  /** 題材が記事になりそうな期間（今日からの日数）。無ければ既定（今日〜75 日あと） */
  win?: { from?: number; to?: number }
  /** 90 日の計画の題材（既定は ./plan.ts の全部） */
  plan?: readonly PlanTopic[]
}) {
  const retired = input.retired ?? []
  const plan = input.plan ?? PLAN_TOPICS
  const system = `あなたは${SITE.name}のブログの編集者です。${SITE.name}は${SITE.area}にある、${SITE.business}の店です。
毎日1本公開するブログ記事の「題材」（題名・slug・カテゴリ・検索キーワード）を考えます。本文は別の書き手が、題名・カテゴリ・キーワードを見て書きます。

# 使ってよい事実（[id] 文）
${FACTS.map((f) => `[${f.id}] ${f.text}`).join('\n')}
このほか、ユーザーのメッセージにある「これまでの題材」（サロンが手で選んだもの）に出てくる施術・設備・時間も事実として使ってよい。

# 題材の決まり
- 一年中読める題材にする。料金・割引・キャンペーン・クーポン・イベント・日付・年・特定の月を題材にしない（季節の一般的な話題は可）
- 上の事実と、これまでの題材に出てくる施術・設備・時間だけを使う。ほかのサービス・メニュー・設備・資格・数字・実績・お客様の声を作らない
- 医療と誤解される題材にしない。次の言葉は題名・キーワード・検索意図に使わない：${TOPIC_BANNED.join('・')}
- 法律と広告の決まり（サイト全体と同じ。1つでもあれば落とす）：「マッサージ」（国家資格の名前）、症状・病気の名前（肩こり・首こり・腰痛・頭痛・眼精疲労・
  不眠・冷え性・むくみ・自律神経・慢性・ゆがみ・矯正 など）、体のしくみや結果（血行・血流・代謝・疲労回復・疲れが取れる・楽になる・体を整える）、
  効果・改善・解消・症状 を題名・キーワード・検索意図に使わない。体の部位（肩・首まわり、腰・背中まわり、目元、足裏）と場面で言う
- 「日々のメンテナンス」「ひと息つく時間」「ほぐしたい部位」のような言い方は可
- 既にある記事・題材と同じ内容にしない（言い換え・語順を変えただけ・地域名を変えただけも同じとみなす）。今回出す候補どうしも、同じ疑問・同じ検索意図にしない（1つの検索意図に1件）
- 固定ページが受け持つ検索語（ユーザーのメッセージの一覧と、「君津 マッサージ」「君津 肩こり」のような地域名＋施術名・症状名そのもの）を主キーワードにしない。
  主キーワードには、君津以外の地域名・当日・駐車・深夜・夜遅く・頻度・料金・〜分・男性・女性・シニア・高齢も入れない（地域・シーン・ガイドのページが受け持つ）
- 固定ページ（ユーザーのメッセージの一覧。ガイド・メニュー・症状・シーン・地域）が答えている疑問を、言い換えて題材にしない
  （例：ヘッドケアとは・足つぼとリフレクソロジーとは・通う頻度・コースの選び方・料金・当日予約・駐車場・夜遅く・男性／女性の利用）。
  症状やシーンのページと同じ悩みを扱うなら、ページが答えていない具体的な場面・切り口にする
- 記事は、調べものをしている人の具体的な疑問に答える切り口にする（選び方／違い／目安／過ごし方／準備／続け方／よくある疑問 など）
- 既にある題材・ページの言い換えより、まだどこにも無い切り口を優先する（例：暮らしの具体的な場面〈長時間の運転・大掃除・引っ越し・旅行の前後・夜勤明け・在宅ワークの日・家事や育児の合間〉と体の疲れ／
  来店の前後の過ごし方の細部〈食事・入浴・水分・服装・施術のあとの予定の立て方〉）。
  ほかの題材・ページの内容を元にしないと書けない題材は出さない
- 傾向・人気・利用者の増減・評判など、事実に無い主張を題名に入れない
- カテゴリを散らす：${CATEGORY_LIST}
- 押し売りや煽りの題名にしない。サロンらしい落ち着いた言葉で

# 出力
JSON だけを出す：{"topics": [...]}。${input.n} 件。各件は
- title：日本語で 20〜45 文字くらい。読者の状況や疑問が分かる題名（「：」で副題を付けてもよい）
- slug：英小文字・数字・ハイフンだけ。内容が分かる英語 2〜6 語（例 "shoulder-care-after-desk-work"）。日付や連番を付けない
- category：${Object.keys(CATEGORY_NAMES).join(' / ')} のどれか
- tags：検索キーワード 3〜4 個（例「デスクワーク 肩まわり」）。最初の1個が記事の主キーワード
- factsUsed：題材が頼る事実 1〜4 個。上の [id]（例 "hours"）か、事実の文・これまでの題材の題名からそのまま抜き出した語句（例 "無料駐車場あり"）だけ。
  題材の slug やページの URL（/menu/… など）は事実ではないので書かない（書いた候補は落とす）
- searchIntent：検索する人が知りたいこと（1文）`

  const staticTitles = new Set([...TOPICS, ...plan].map((t) => t.title))
  const autoTitles = new Set(input.auto.map((t) => t.title))
  const otherPostTitles = [...new Set(input.posts.map((p) => p.title))].filter((t) => !staticTitles.has(t) && !autoTitles.has(t))
  const known = new Map([...TOPICS, ...plan, ...input.auto].map((t) => [t.slug, t.title]))
  const line = (t: { title: string; slug: string; category: string; tags: string[] }) =>
    `- ${t.title}（${t.slug}・${t.category}・${t.tags.join('／')}）`

  const user = `今日は ${input.today}（${season(input.today)}）です。新しい題材を ${input.n} 件考えてください。
${seasonPromptLine(input.today, input.win)}

## これまでの題材（サロンが手で選んだもの。どれも記事になっています）
${TOPICS.map(line).join('\n')}

## これから書く予定の題材（サロンが選んだ 90 日の計画。記事になったもの・これから書くもの。同じ・似た題材にしない）
${plan.length ? plan.map(line).join('\n') : '（ありません）'}

## 自動で作った題材（記事になったもの・これから書くもの）
${input.auto.length ? input.auto.map(line).join('\n') : '（まだありません）'}

## 固定ページにまとめた元の題材（記事にしない。同じ・似た題材にしない。題名の言葉はサイトの決まりに合わないものを含むので、言葉も使わない）
${CONSOLIDATED_TOPICS.map((t) => `- ${t.title}（${t.slug}）`).join('\n')}

## そのほかの記事の題名
${otherPostTitles.length ? otherPostTitles.map((t) => `- ${t}`).join('\n') : '（ありません）'}

## 最近うまく書けなかった題材（同じ・似た題材にしない）
${input.avoid.length ? input.avoid.map((s) => `- ${known.get(s) ?? s}（${s}）`).join('\n') : '（ありません）'}

## 使わないことにした題材（固定ページ・ほかの題材と重なる、など。同じ・似た題材にしない）
${retired.length ? retired.map((t) => `- ${t.title}（${t.slug}）… ${t.reason}`).join('\n') : '（ありません）'}

## 固定ページ（この疑問・検索意図はページが受け持つ。記事の主題にしない）
${FIXED_PAGES.map((p) => `- ${p.label}（${p.href}）`).join('\n')}

## 固定ページの中のよくある質問（ページが答えている。同じ疑問を、言い換えても題材にしない。「…」は数字などが入る所）
${pageFaqLines().join('\n')}`
  return { system, user }
}

/**
 * 固定ページの中のよくある質問を、同じ文はまとめて「- 質問（/a・/b）」の行にする。
 * 2026-12-16：90 日の計画の 4 件が、ページの中の FAQ（/faq の「話さずに過ごしても…」など）と同じ疑問だった。
 * 題名の似かた（Dice）では言い換えの重なりを拾えない（本物の重なりでも 0.29〜0.38）ため、題材を作るモデルに一覧で渡す
 */
export function pageFaqLines(faqs: readonly { href: string; q: string }[] = SITE_FAQS): string[] {
  const byQ = new Map<string, string[]>()
  for (const f of faqs) {
    const hrefs = byQ.get(f.q) ?? []
    if (!hrefs.includes(f.href)) hrefs.push(f.href)
    byQ.set(f.q, hrefs)
  }
  return [...byQ].map(([q, hrefs]) => `- ${q}（${hrefs.join('・')}）`)
}

/**
 * 題材の依頼（API に送る中身）。
 *   body：Haiku 5.5・考えてから答える（adaptive thinking・effort high）・max_tokens 64000・構造化出力（JSON スキーマ）。ストリーミングで送る。
 *         temperature などは送らない（Haiku 5.5 では 400）。fallbacks も送らない（Haiku 5.5 には無い）
 *   previous：安全網で戻す前の形（2026-12-07 夜までの依頼そのまま：Sonnet 4.6・max_tokens 8000・構造化出力だけ・ストリーミングなし）
 */
export function topicRequests(prompt: { system: string; user: string }) {
  const messages = [{ role: 'user' as const, content: prompt.user }]
  const format = { type: 'json_schema', schema: TOPIC_SCHEMA }
  return {
    body: {
      model: TOPIC_MODEL,
      max_tokens: TOPIC_MAX_TOKENS,
      system: prompt.system,
      messages,
      thinking: { type: 'adaptive' },
      output_config: { effort: TOPIC_EFFORT, format },
    },
    previous: {
      model: PREVIOUS_TOPIC_MODEL,
      max_tokens: PREVIOUS_TOPIC_MAX_TOKENS,
      system: prompt.system,
      messages,
      output_config: { format },
    },
  }
}

/** JSON を読む（構造化出力で JSON だけが返る想定。念のため前後の文やコードの囲みを外す） */
function parseTopicsJson(text: string): unknown[] {
  const s = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '')
  const start = s.indexOf('{')
  const end = s.lastIndexOf('}')
  if (start < 0 || end <= start) throw new Error('題材の応答に JSON がありません')
  const j = JSON.parse(s.slice(start, end + 1)) as { topics?: unknown }
  if (!Array.isArray(j.topics)) throw new Error('題材の応答に topics の配列がありません')
  return j.topics
}

/** 記録に残すトークン（呼び出しごと。モデル・手順・stop_reason つき）。費用はモデルごとの料金で（lib/autopost/claude.ts） */
const usageRows = (calls: ClaudeCallLog[]) =>
  calls.map((c) => ({
    step: c.step,
    model: c.model,
    stopReason: c.stopReason,
    ...(c.category !== undefined ? { category: c.category } : {}),
    ...c.usage,
    costUsd: c.costUsd,
    ms: c.ms,
  }))

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : String(err)).slice(0, 500)

/** 題材の実行の記録（blog/runs/<日付>/<時刻>-topics-<added|skipped|failed>.json）。書けなくても本体は止めない */
export async function recordTopicsRun(
  ops: BlobOps,
  status: ReplenishOutcome['status'],
  body: Record<string, unknown>,
  now: Date = new Date(),
) {
  const time = new Date(now.getTime() + 9 * 3600 * 1000).toISOString().slice(11, 19).replaceAll(':', '')
  await ops
    .create(runPath(todayStr(), time, 'topics', status), JSON.stringify({ at: now.toISOString(), slot: 'topics', ...body }, null, 2), 'application/json')
    .catch((e) => console.warn('[blog] 題材の実行の記録を残せませんでした', e))
}

// ─── 置き場所（Vercel Blob） ──────────────────────────────────────────────────

/**
 * 自動の題材の置き場所と補充（本番は vercelBlobOps、試験は memoryBlobOps）。
 * client は記事を書くのと同じもの（app/api/cron/daily-post/route.ts で作る）
 */
export class AutoTopicStore implements TopicSource {
  private readonly runId = randomUUID()
  constructor(
    private readonly ops: BlobOps,
    private readonly opts: { client?: Anthropic; now?: () => Date; record?: boolean } = {},
  ) {}

  private now() {
    return this.opts.now ? this.opts.now() : new Date()
  }

  /** ファイルの中身そのまま（壊れた行も含む）と ETag。無ければ空。JSON が壊れていれば投げる（上書きしない） */
  private async readRaw(): Promise<{ topics: unknown[]; etag: string | null }> {
    const head = await this.ops.head(TOPICS_STATE_PATH)
    if (!head) return { topics: [], etag: null }
    const raw = await this.ops.read(TOPICS_STATE_PATH, { fresh: true })
    if (raw === null) return { topics: [], etag: null }
    const j = JSON.parse(raw) as { topics?: unknown }
    if (!Array.isArray(j.topics)) throw new Error(`${TOPICS_STATE_PATH} の形が違います（topics の配列が無い）`)
    return { topics: j.topics, etag: head.etag }
  }

  /** 保存してある題材すべて（使わないことにしたものも。新しい候補との重なりの確かめに使う） */
  async listAll(): Promise<AutoTopic[]> {
    return (await this.readRaw()).topics.map(asAutoTopic).filter((t): t is AutoTopic => t !== null)
  }

  /** 使う題材（RETIRED_AUTO_TOPICS を除く。選ぶ・数えるのはこちら） */
  async list(): Promise<AutoTopic[]> {
    return (await this.listAll()).filter((t) => !isRetiredTopic(t.slug))
  }

  /** 題材を足す（既にある行は1つも消さない。同じ slug は足さない）。鍵を持っている間だけ呼ぶ */
  private async save(add: AutoTopic[]): Promise<number> {
    for (let i = 0; i < 3; i++) {
      const { topics, etag } = await this.readRaw()
      const have = new Set(topics.map((t) => (t && typeof t === 'object' ? (t as { slug?: unknown }).slug : undefined)))
      const fresh = add.filter((t) => !have.has(t.slug))
      const body = JSON.stringify({ version: 1, topics: [...topics, ...fresh] }, null, 2)
      const r =
        etag === null
          ? await this.ops.create(TOPICS_STATE_PATH, body, 'application/json')
          : await this.ops.replace(TOPICS_STATE_PATH, body, 'application/json', etag)
      if (r === 'created' || r === 'replaced') return fresh.length
    }
    throw new Error(`${TOPICS_STATE_PATH} を書けませんでした（ほかの書き込みと重なりました）`)
  }

  private async takeLock(): Promise<boolean> {
    const body = JSON.stringify({ runId: this.runId, startedAt: this.now().toISOString() })
    if ((await this.ops.create(TOPICS_LOCK_PATH, body, 'application/json')) === 'created') return true
    const held = await this.ops.head(TOPICS_LOCK_PATH)
    if (!held) return (await this.ops.create(TOPICS_LOCK_PATH, body, 'application/json')) === 'created'
    if (Date.now() - Date.parse(held.uploadedAt) < TOPICS_LOCK_STALE_MS) {
      const raw = await this.ops.read(TOPICS_LOCK_PATH, { fresh: true }).catch(() => null)
      return Boolean(raw?.includes(this.runId))
    }
    return (await this.ops.replace(TOPICS_LOCK_PATH, body, 'application/json', held.etag)) === 'replaced'
  }

  private async releaseLock() {
    await this.ops
      .remove(TOPICS_LOCK_PATH)
      .catch((e) => console.warn('[blog] 題材の鍵を消せませんでした（15分たつと、次の実行が古い鍵として引き継ぎます）', e))
  }

  private async record(status: ReplenishOutcome['status'], body: Record<string, unknown>) {
    if (this.opts.record === false) return
    await recordTopicsRun(this.ops, status, body, this.now())
  }

  /**
   * Claude に候補を出させる（記事と同じ client。モデルは TOPIC_MODEL）。
   * 応答が max_tokens で切れたら、時間が残っていれば半分の件数で1回だけ頼み直す。
   * 呼び出しごとの記録は log に、安全網が働いたら fallbacks に足す
   */
  private async ask(
    posts: PostMeta[],
    all: AutoTopic[],
    avoid: string[],
    run: { deadlineMs: number; log: ClaudeCallLog[]; fallbacks: ModelFallback[]; win?: { from?: number; to?: number } },
  ) {
    const client = this.opts.client ?? new Anthropic()
    const auto = all.filter((t) => !isRetiredTopic(t.slug))
    const retired = all.filter((t) => isRetiredTopic(t.slug)).map((t) => ({ title: t.title, slug: t.slug, reason: RETIRED_AUTO_TOPICS[t.slug] }))
    const once = async (n: number) => {
      const { body, previous } = topicRequests(buildTopicPrompt({ posts, auto, avoid, retired, today: todayStr(), n, win: run.win }))
      const r = await callClaude(client, {
        step: n === CANDIDATES_PER_CALL ? 'topics' : 'topics-half',
        body,
        stream: true,
        previous,
        deadlineMs: run.deadlineMs,
        onCall: (c) => run.log.push(c),
        onFallback: (f) => run.fallbacks.push(f),
      })
      return parseTopicsJson(r.text)
    }
    try {
      return await once(CANDIDATES_PER_CALL)
    } catch (err) {
      // 応答が max_tokens で切れた（考える分が長すぎた）→ 半分の件数で1回だけ頼み直す（時間が残っていれば）
      if (!(err instanceof ClaudeStopError && err.stopReason === 'max_tokens')) throw err
      if (run.deadlineMs - Date.now() < MIN_TOPIC_CALL_MS) throw err
      console.warn(`[blog] 題材の応答が max_tokens で切れたので、${Math.floor(CANDIDATES_PER_CALL / 2)} 件で頼み直します`)
      return await once(Math.floor(CANDIDATES_PER_CALL / 2))
    }
  }

  /**
   * Cron（slot=topics）：使っていない題材が threshold 本より少なければ補充する（API は maxCalls 回まで）。
   * threshold 本以上なら API を呼ばずに見送る（記録は skipped）
   */
  async ensure(input: { posts: PostMeta[]; avoid: string[]; threshold?: number; maxCalls?: number; trigger?: string; timeoutMs?: number }) {
    const threshold = input.threshold ?? TOPIC_THRESHOLD
    const t0 = Date.now()
    let unused: number
    try {
      unused = countUnusedTopics(
        input.posts.map((p) => p.slug),
        await this.list(),
        jstDay(this.now()),
      )
    } catch (err) {
      // 題材のファイルが読めない・壊れている → 補充しない（上書きもしない）。記録だけ残す
      const outcome: ReplenishOutcome = {
        status: 'failed',
        reason: `題材の一覧を読めませんでした：${errorMessage(err)}`,
        added: 0,
        rejected: 0,
        unusedBefore: 0,
        unusedAfter: 0,
        calls: 0,
        titles: [],
      }
      await this.record('failed', { trigger: input.trigger ?? 'cron', ...outcome, model: TOPIC_MODEL, seconds: (Date.now() - t0) / 1000 })
      return outcome
    }
    if (unused >= threshold) {
      const outcome: ReplenishOutcome = {
        status: 'skipped',
        reason: `使っていない題材が ${unused} 本あります（${threshold} 本以上）`,
        added: 0,
        rejected: 0,
        unusedBefore: unused,
        unusedAfter: unused,
        calls: 0,
        titles: [],
      }
      await this.record('skipped', { trigger: input.trigger ?? 'cron', ...outcome, threshold, model: TOPIC_MODEL, seconds: (Date.now() - t0) / 1000 })
      return outcome
    }
    return this.replenish({
      posts: input.posts,
      avoid: input.avoid,
      trigger: input.trigger ?? 'cron',
      maxCalls: input.maxCalls ?? MAX_TOPIC_CALLS,
      threshold,
      timeoutMs: input.timeoutMs !== undefined ? input.timeoutMs - (Date.now() - t0) : undefined,
    })
  }

  async replenish(input: {
    posts: PostMeta[]
    avoid: string[]
    trigger: string
    maxCalls: number
    threshold: number
    timeoutMs?: number
  }): Promise<ReplenishOutcome> {
    const t0 = Date.now()
    // 持ち時間（Cron の回は 600 秒。記事の回の中の補充は呼ぶ側が決める）。過ぎたら呼び出しを打ち切る
    const deadlineMs = t0 + (input.timeoutMs ?? TOPIC_RUN_BUDGET_MS)
    const slugs = input.posts.map((p) => p.slug)
    const accepted: AutoTopic[] = []
    const rejected: Rejected[] = []
    const log: ClaudeCallLog[] = []
    const fallbacks: ModelFallback[] = []
    let calls = 0
    let longestMs = 0
    let unusedBefore = 0
    let unusedAfter = 0
    let status: ReplenishOutcome['status'] = 'failed'
    let reason: string | undefined
    let stoppedForTime: string | undefined

    let locked: boolean | Error
    try {
      locked = await this.takeLock()
    } catch (err) {
      locked = err instanceof Error ? err : new Error(String(err))
    }
    if (locked !== true) {
      const outcome: ReplenishOutcome = {
        status: locked === false ? 'skipped' : 'failed',
        reason:
          locked === false
            ? 'ほかの実行が題材を補充しています（鍵 blog/locks/topics.json）'
            : `題材の鍵を取れませんでした：${errorMessage(locked)}`,
        added: 0,
        rejected: 0,
        unusedBefore: 0,
        unusedAfter: 0,
        calls: 0,
        titles: [],
      }
      await this.record(outcome.status, { trigger: input.trigger, ...outcome, model: TOPIC_MODEL, seconds: (Date.now() - t0) / 1000 })
      return outcome
    }
    try {
      unusedBefore = countUnusedTopics(slugs, await this.list(), jstDay(this.now()))
      unusedAfter = unusedBefore
      for (let i = 0; i < input.maxCalls; i++) {
        if (i > 0 && unusedAfter >= input.threshold) break
        // 時間の残りを見る（1回目は MIN_TOPIC_CALL_MS、2回目は「1回目の 1.3 倍」と MIN_TOPIC_CALL_MS の長いほうが要る）
        const left = deadlineMs - Date.now()
        const need = Math.max(MIN_TOPIC_CALL_MS, 1.3 * longestMs)
        if (left < need) {
          stoppedForTime = `残り ${Math.round(left / 1000)} 秒で、${i + 1} 回目の呼び出しに要る ${Math.round(need / 1000)} 秒に足りない`
          console.log(`[blog] 題材の呼び出しをやめる（${stoppedForTime}）`)
          break
        }
        const all = await this.listAll() // 使わないことにした題材とも重ねない
        const win = windowFor(unusedAfter, { today: jstDay(this.now()), used: slugs }) // 未使用の数と計画の残りから、記事になりそうな期間
        calls++
        const c0 = Date.now()
        const candidates = await this.ask(input.posts, all, input.avoid, { deadlineMs, log, fallbacks, win })
        longestMs = Math.max(longestMs, Date.now() - c0)
        const v = validateCandidates(candidates, { posts: input.posts, auto: all, now: this.now(), win })
        rejected.push(...v.rejected)
        if (v.accepted.length) {
          await this.save(v.accepted)
          accepted.push(...v.accepted)
        }
        unusedAfter = countUnusedTopics(slugs, await this.list(), jstDay(this.now()))
      }
      status = accepted.length ? 'added' : 'failed'
      if (!accepted.length) {
        reason = calls === 0 ? `時間が足りないため呼びませんでした（${stoppedForTime ?? '不明'}）` : `候補 ${rejected.length} 件がすべて検査で落ちました`
      }
    } catch (err) {
      status = accepted.length ? 'added' : 'failed'
      reason = errorMessage(err)
      console.error('[blog] 題材の補充に失敗しました', err)
    } finally {
      await this.releaseLock()
    }
    const outcome: ReplenishOutcome = {
      status,
      ...(reason ? { reason } : {}),
      added: accepted.length,
      rejected: rejected.length,
      unusedBefore,
      unusedAfter,
      calls,
      titles: accepted.map((t) => t.title),
      costUsd: sumCost(log),
      ...(fallbacks[0] ? { modelFallback: fallbacks[0] } : {}),
    }
    await this.record(status, {
      trigger: input.trigger,
      ...outcome,
      accepted: accepted.map((t) => ({ title: t.title, slug: t.slug, category: t.category, tags: t.tags, factsUsed: t.factsUsed, searchIntent: t.searchIntent })),
      rejectedCandidates: rejected,
      threshold: input.threshold,
      diceThreshold: Number(DICE_THRESHOLD.toFixed(3)),
      model: TOPIC_MODEL,
      // API の応答ごと（手順・モデル・stop_reason・トークン・費用・時間）。安全網が働いた回は、前のモデルの行も入る
      usage: usageRows(log),
      requests: log.length,
      ...(stoppedForTime ? { stoppedForTime } : {}),
      seconds: (Date.now() - t0) / 1000,
    })
    return outcome
  }
}

/**
 * その日に失敗した題材（記事の回の記録 blog/runs/<日付>/ の失敗と、試して落ちた題材）。その日はもう選ばない
 */
/**
 * 今日と、その前の days-1 日に失敗した題材（記事を書く回で、いちばん先に試す題材から外す）。
 * 2026-12-16 レビュー：その日の失敗だけを外していたので、書けない計画の題材を毎日いちばん先に試し続けていた。
 * 外すのは days 日のあいだだけ（そのあとは、また計画の順で試す）。Blob の一覧は 1 日 1 回なので、days を大きくしすぎない
 */
export async function failedTopicsRecent(ops: BlobOps, today: string, days = 4): Promise<string[]> {
  const out = new Set<string>()
  for (let i = 0; i < days; i++) for (const id of await failedTopicsToday(ops, addDaysJst(today, -i))) out.add(id)
  return [...out]
}

export async function failedTopicsToday(ops: BlobOps, date: string): Promise<string[]> {
  const out = new Set<string>()
  for (const e of await ops.list(`${RUNS_PREFIX}${date}/`)) {
    const name = parseRunPath(e.pathname)
    if (!name || name.slot === 'topics') continue
    if (name.status === 'failed' && name.topicId) out.add(name.topicId)
    if (name.status !== 'failed' && name.status !== 'published') continue
    try {
      const body = JSON.parse((await ops.read(e.pathname)) ?? '{}') as { attempts?: { ok?: unknown; topicId?: unknown }[] }
      for (const a of body.attempts ?? []) if (a && a.ok === false && typeof a.topicId === 'string') out.add(a.topicId)
    } catch {
      // 読めない記録は飛ばす
    }
  }
  return [...out]
}
