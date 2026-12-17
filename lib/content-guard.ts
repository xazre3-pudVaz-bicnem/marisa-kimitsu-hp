/**
 * 文章の決まりの検査（サイトのページ・ブログの記事・自動投稿の記事で共通）。
 *
 * 出どころ（2026-12-16 に調べた。詳しくは docs/content-rules.md）：
 * - あはき法（1条・7条）と厚生労働省「あん摩マッサージ指圧師、はり師、きゅう師及び柔道整復師等の広告に関するガイドライン」
 *   （2025-02-18。無資格の施術所の広告・ウェブサイトの項 VII-3(6)）
 *   → 無資格の店は「マッサージ」と言わない。腰痛・慢性の肩こり・疲労などの症状の施術をうたわない
 * - 景品表示法（優良誤認・有利誤認・ステマ告示）→ 効果の断定・No.1・最安・作った口コミをしない
 * - 日本リラクゼーション業協会のガイドライン（経済産業省のサイトに掲載）→ 「マッサージ」は動詞としても使わない
 *
 * 'error' は検査（npm run check:content・npm test）と自動投稿の公開前の検査で止める。'warn' は知らせるだけ。
 */
import { COURSES, NOMINATION_FEE } from '../data/menu'
import { SHOP_INFO } from './constants'

export type GuardSeverity = 'error' | 'warn'

export type GuardRule = {
  id: string
  re: RegExp
  severity: GuardSeverity
  /** なぜだめか・何に言い換えるか */
  note: string
}

export const GUARD_RULES: GuardRule[] = [
  {
    id: 'massage',
    // 「あん摩マッサージ指圧」（国家資格の名前を、違いの説明で出すとき）だけは許す
    re: /(?<!あん摩)マッサージ(?!指圧)|ﾏｯｻｰｼﾞ|揉みほぐしマッサージ/g,
    severity: 'error',
    note: '「マッサージ」は国家資格（あん摩マッサージ指圧師）の業務の名前。もみほぐし・ボディケア・ほぐし・リラクゼーションと言う',
  },
  {
    id: 'medical',
    re: /治る|治り|治ら|治療|治し|完治|根治|根本的|改善|解消|効く|効き目|効能|特効|症状|患者|問診|診療|診察|診断|来院|クリニック|メディカル|処方/g,
    severity: 'error',
    note: '医療・治療と誤解される言葉。体験・時間の過ごし方・ほぐす部位で書く（例：「ほぐす」「くつろぐ」「ひと息つく」）',
  },
  {
    id: 'effect',
    // 「効果を約束する・保証する・うたう」もの（否定・説明）は許す
    re: /効果(?!を(約束|保証|うた|お約束)|・効能をうた)/g,
    severity: 'error',
    note: '効果をうたわない（景品表示法の優良誤認・ガイドライン VI-4・VII-3）。「〜のための時間」「〜をほぐす」で書く',
  },
  {
    id: 'symptom',
    re: /肩こり|肩凝り|肩コリ|首こり|首コリ|腰痛|頭痛|眼精疲労|不眠|睡眠の質|冷え性|冷え症|むくみ|浮腫|自律神経|慢性|ストレートネック|坐骨神経|ヘルニア|四十肩|五十肩|頸椎|生理痛|更年期|便秘|肩甲骨はがし|骨盤矯正|姿勢矯正|猫背矯正|矯正|歪み|ゆがみ/g,
    severity: 'error',
    note: '症状・病気の名前は「〜が気になる方に」でも使わない（ガイドライン VII-3(6)・パブコメ No.30）。部位（肩・首まわり）や場面（デスクワークのあと）で書く',
  },
  {
    id: 'physiology',
    re: /血行|血流|老廃物|デトックス|代謝|リンパの流れ|リンパを流|疲労物質|乳酸|免疫|ホルモン|脳脊髄液|疲労回復|回復を早め|疲れ(が|を)(取|と)れ|疲れが抜け|(楽|らく)にな[るりっれ]|軽くな[るりっれ]|(体|からだ|身体|心身|バランス|コンディション|姿勢|骨格)(を|が)?(整え|整う|整い)|呼吸が整[うい]/g,
    severity: 'error',
    // 2026-12-16：「ゆっくり呼吸を整える」（読む人が自分でする動作）は許す。「呼吸が整う」（施術の結果）は止める
    note: '体のしくみ・結果をうたう言い方（裏付けが出せない）。ほぐす部位・時間・感じ方の説明にする',
  },
  {
    id: 'superlative',
    re: /No\.?\s?1|ナンバーワン|ナンバー1|日本一|地域一番|地域No|最安|一番人気|人気No|満足度|業界初|絶対|必ず(楽|良く|よく|効|ほぐれ|満足|すっきり|スッキリ)|安心安全|安全安心|痛くない|痛みのない|からだにやさしい|体にやさしい|身体にやさしい|確かな技術/g,
    severity: 'error',
    note: '最上級・断定（景品表示法・ガイドライン VI-4(2)）。根拠のある事実だけを書く',
  },
  {
    id: 'fake-voice',
    // 2026-12-16：「〜という声かけ」「〜という声をかけて」（伝え方の説明）は許す
    re: /お客様の声|ご感想|口コミより|(?:という|との)声(?!を?\s*(?:かけ|掛け))|喜びの声|ご来店も多く|という方が多く/g,
    severity: 'error',
    note: '作った口コミ・感想は載せない（ステマ告示）。口コミは data/reviews.ts の件数・平均と、ホットペッパービューティーへのリンクだけ',
  },
  {
    id: 'placeholder',
    re: /写真準備中|画像準備中|0439-00-0000|299-1100|TODO|ダミー/g,
    severity: 'error',
    note: '仮の値・準備中の表示を公開しない',
  },
  {
    id: 'closed-days',
    re: /年中無休/g,
    severity: 'error',
    note: 'ホットペッパービューティーの掲載は「年末年始カレンダーに応じて」。SHOP_INFO.closedDays を使う',
  },
  {
    id: 'line',
    re: /LINE(から|で|より|・)/g,
    severity: 'warn',
    note: '公式の LINE はまだ無い。LINE の文は LINE_URL があるときだけ出す（{LINE_URL && ...}）',
  },
  {
    id: 'route',
    re: /国道127号/g,
    severity: 'warn',
    note: '道順の道路名は確かめたものだけ（君津駅からは県道159号・158号。lib/constants.ts）',
  },
  {
    id: 'price-pressure',
    // 2026-12-16：「残り10分」（施術の残りの時間）は許す。「残り1枠」「残り3名」のような空きの少なさは止める
    re: /今だけ|期間限定|残り\s*\d+\s*(?:枠|名|席|組|人|室|部屋|日|点|個|件|台)|残りわずか|残り(?:少な|僅か)|急いで|先着/g,
    severity: 'error',
    note: '本当でない期限・空きの少なさを書かない（空き状況は取れない）',
  },
]

export type GuardHit = { rule: string; severity: GuardSeverity; match: string; index: number; context: string; note: string }

/** 文章を検査する（コードの注釈は除いてから渡すこと：stripCodeComments） */
export function checkText(text: string, opts: { ignore?: string[] } = {}): GuardHit[] {
  const hits: GuardHit[] = []
  for (const rule of GUARD_RULES) {
    if (opts.ignore?.includes(rule.id)) continue
    rule.re.lastIndex = 0
    let m: RegExpExecArray | null
    while ((m = rule.re.exec(text))) {
      const i = m.index
      hits.push({
        rule: rule.id,
        severity: rule.severity,
        match: m[0],
        index: i,
        context: text.slice(Math.max(0, i - 24), i + m[0].length + 24).replace(/\s+/g, ' '),
        note: rule.note,
      })
      if (m[0].length === 0) rule.re.lastIndex++
    }
  }
  return hits
}

export const errorsOf = (hits: GuardHit[]) => hits.filter((h) => h.severity === 'error')

/** サイト・記事に出してよい金額（data/menu.ts の料金・指名料） */
export const ALLOWED_PRICES = new Set<number>([...COURSES.map((c) => c.price), NOMINATION_FEE])

/**
 * 「¥4,500」「4,500円」「1万円」「5千円」の形の 100 円以上の金額で、料金表（ALLOWED_PRICES）に無いもの（古い料金・作った料金）。
 * 「¥7,000まで」「5,000円以内」のような予算の上限（料金ではない）と、「100円ショップ」「500円玉」「1万円札」は除く。
 * サイトの検査（lib/content-scan.ts）と自動投稿の公開前の検査で共通。
 * 2026-12-16（レビュー）：もとは 1,000 円以上の「¥」「円」の形だけを見ていて、「指名料300円」「1万円」「100,000円」が通っていた
 */
export function unknownPrices(text: string): { index: number; text: string; yen: number }[] {
  const num = String.raw`(\d{1,3}(?:,\d{3})+|\d+)`
  const notPrice = String.raw`(?!\s?(?:まで|以内|以下|ショップ|均|玉|硬貨|札))`
  const re = new RegExp(`[¥￥]\\s?${num}(?![\\d,])${notPrice}|(?<![\\d,.])${num}\\s?(万|千)?\\s?円${notPrice}`, 'g')
  const out: { index: number; text: string; yen: number }[] = []
  for (const m of text.matchAll(re)) {
    const unit = m[3] === '万' ? 10000 : m[3] === '千' ? 1000 : 1
    const n = Number((m[1] ?? m[2]).replace(/,/g, '')) * unit
    if (n >= 100 && !ALLOWED_PRICES.has(n)) out.push({ index: m.index ?? 0, text: m[0], yen: n })
  }
  return out
}

/**
 * 文章の中の営業時間が、店の事実（lib/constants.ts の SHOP_INFO。data/facts-lock.ts の控えと同じ）と違うところ。2026-12-16 から。
 * サイトの検査（lib/content-scan.ts）と自動投稿の公開前の検査で共通。
 *   閉店：「0時まで営業」「22:00まで営業しています」「24時閉店」「閉店は0時」
 *   最終受付：「最終受付は23時」「最終受付は夜10時」「23時まで受付」「受付は22時まで」
 *   範囲：「営業時間は10時から22時まで」「営業時間は、9:00〜24:00です」「10:00〜22:00まで営業」「受付時間は10:00〜23:00」
 *   開店：「11時から営業」「10時オープン」「開店は10時」
 * 時刻は「22時」「22:00」「夜10時」「午後10時」「深夜0時」「夜12時（＝24時）」「23時半」を読む。「24時間」は時刻として読まない。
 * 「22時までに寝る」「21:00〜21:30 に始める」「9時〜18時の営業の仕事」のような、店の営業時間でない時刻は見ない。
 * 2026-12-16（レビュー）：もとの形は「N時まで営業」「営業 N時〜N時」だけで、「22:00まで営業」「10時から22時まで」「夜10時」を見落としていた
 */
export function wrongHours(text: string): { index: number; text: string }[] {
  const t = text.normalize('NFKC')
  const minOf = (hhmm: string) => {
    const [h, m] = hhmm.split(':').map(Number)
    return h * 60 + (m || 0)
  }
  const open = minOf(SHOP_INFO.openTime)
  const close = minOf(SHOP_INFO.closeTime)
  const last = minOf(SHOP_INFO.lastOrder)
  const isClose = (m: number) => m === close || m === close % (24 * 60)
  // 時刻（捕まえる組を持たない形。読むのは timeOf）
  const T = String.raw`(?:(?:夜|午後|深夜|午前|朝)\s*)?\d{1,2}(?::\d{2}|時(?!間)(?:半)?)`
  const SEP = String.raw`\s*(?:〜|~|-|–|—|―|−|から)\s*`
  const timeOf = (s: string): number => {
    const m = s.match(/(?:(夜|午後|深夜|午前|朝)\s*)?(\d{1,2})(?::(\d{2})|時(半)?)/)
    if (!m) return NaN
    let h = Number(m[2])
    // 「夜0時」は0時（＝閉店の24時）。「午後0時」は昼の12時
    if (m[1] === '午後' && h < 12) h += 12
    else if (m[1] === '夜' && h >= 1 && h < 12) h += 12
    else if ((m[1] === '夜' || m[1] === '深夜') && h === 12) h = 24
    return h * 60 + (m[3] ? Number(m[3]) : m[4] ? 30 : 0)
  }
  const rules: { re: RegExp; ok: (a: number, b: number) => boolean }[] = [
    // 閉店
    { re: new RegExp(`(${T})\\s*まで\\s*(?:の|は)?\\s*(?=営業|開いて|開店|やって|オープン)`, 'g'), ok: (a) => isClose(a) },
    { re: new RegExp(`閉店(?:時間|時刻)?\\s*(?:は|:)?\\s*(${T})`, 'g'), ok: (a) => isClose(a) },
    { re: new RegExp(`(${T})\\s*(?:に)?閉店`, 'g'), ok: (a) => isClose(a) },
    // 最終受付
    { re: new RegExp(`(?:最終受付|最終受け付け|最終の受付|ラストオーダー|受付終了)(?:時間|時刻)?\\s*(?:は|の|:)?\\s*(${T})`, 'g'), ok: (a) => a === last },
    { re: new RegExp(`(${T})\\s*まで\\s*(?:の)?\\s*(?=受け付け|受付)`, 'g'), ok: (a) => a === last },
    { re: new RegExp(`(?<!最終)(?:受付|受け付け)(?:時間)?\\s*(?:は|:)?[、,\\s]*(${T})\\s*まで`, 'g'), ok: (a) => a === last },
    // 範囲
    { re: new RegExp(`営業(?:時間)?\\s*(?:は|:)?[、,\\s]*(${T})${SEP}(${T})`, 'g'), ok: (a, b) => a === open && isClose(b) },
    {
      re: new RegExp(`(${T})${SEP}(${T})\\s*(?:まで)?\\s*(?:の|で)?\\s*営業(?=し|中|で|時間|日|。|、|！|!|\\s|$|）|\\)|です|の(?:お店|店|サロン))`, 'g'),
      ok: (a, b) => a === open && isClose(b),
    },
    { re: new RegExp(`(?:受付|受け付け)(?:時間)?\\s*(?:は|:)?[、,\\s]*(${T})${SEP}(${T})`, 'g'), ok: (a, b) => a === open && b === last },
    // 開店
    { re: new RegExp(`(?:開店|オープン)(?:時間|時刻)?\\s*(?:は|:)?\\s*(${T})`, 'g'), ok: (a) => a === open },
    { re: new RegExp(`(${T})\\s*(?:に|から)?\\s*(?:開店|オープン)`, 'g'), ok: (a) => a === open },
    { re: new RegExp(`(${T})\\s*から\\s*営業(?=し|中|。|、|\\s|$|です)`, 'g'), ok: (a) => a === open },
  ]
  const out: { index: number; text: string }[] = []
  const seen = new Set<number>()
  for (const r of rules) {
    for (const m of t.matchAll(r.re)) {
      const a = timeOf(m[1])
      const b = m[2] === undefined ? NaN : timeOf(m[2])
      if (r.ok(a, b)) continue
      const i = m.index ?? 0
      if (seen.has(i)) continue
      seen.add(i)
      out.push({ index: i, text: m[0] })
    }
  }
  return out.sort((x, y) => x.index - y.index)
}

/**
 * .ts/.tsx のソースから注釈（// … と /* … *\/ と {/* … *\/}）を除く。文字列の中の // （URL）は残す。
 * 厳密な字句解析ではないが、このサイトのソースの書き方では十分
 */
export function stripCodeComments(src: string): string {
  let out = ''
  let i = 0
  let quote: string | null = null
  while (i < src.length) {
    const c = src[i]
    const n = src[i + 1]
    if (quote) {
      out += c
      if (c === '\\') {
        out += n ?? ''
        i += 2
        continue
      }
      if (c === quote) quote = null
      i++
      continue
    }
    if (c === '"' || c === "'" || c === '`') {
      quote = c
      out += c
      i++
      continue
    }
    if (c === '/' && n === '/') {
      while (i < src.length && src[i] !== '\n') i++
      continue
    }
    if (c === '/' && n === '*') {
      i += 2
      // 改行は残す（検査の結果の行番号がずれないように）
      while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) {
        if (src[i] === '\n') out += '\n'
        i++
      }
      i += 2
      continue
    }
    out += c
    i++
  }
  return out
}
