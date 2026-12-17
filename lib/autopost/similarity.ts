/**
 * 題名の似かた（文字の 2-gram の Dice 係数）。題材を作るとき（lib/autopost/topics.ts）と、題材を選ぶとき（generate.ts の pickTopic）で共通。
 * 2026-12-16 に topics.ts から移した（generate.ts からも使うため。topics.ts は generate.ts を読むので、逆向きに読むと循環する）
 */

/**
 * 似すぎとみなす値。2026-12-07〜12-16 の本番は 0.50（もとは「手の題材どうしのいちばん高い値＋0.05、上限 0.50」で、
 * 手の題材 32 本で上限の 0.50 になっていた）。2026-12-16 に手の題材を 4 本にしたとき、式のままだと 0.30 に下がる（厳しくなりすぎて
 * 題材の候補が通らなくなる）ので、本番と同じ 0.50 を値で持つ。ゆるめない（AGENTS.md）
 */
export const DICE_THRESHOLD = 0.5

/** 比べる前の形：全角半角をそろえ、小文字にし、店の名前（どの題名にも入る）と記号・空白を除く */
export function normTitleForDice(s: string): string {
  return s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/もみほぐし\s*marisa|marisa\s*君津店|marisa/g, '')
    .replace(/[\s、。，．・：:；;！!？?「」『』（）()［］[\]【】〜~—–_/／｜|＋+＆&＊*"'“”‘’-]/g, '')
}

function bigrams(s: string): Map<string, number> {
  const n = normTitleForDice(s)
  const m = new Map<string, number>()
  for (let i = 0; i < n.length - 1; i++) {
    const b = n.slice(i, i + 2)
    m.set(b, (m.get(b) ?? 0) + 1)
  }
  return m
}

export function dice(a: string, b: string): number {
  const A = bigrams(a)
  const B = bigrams(b)
  let sizeA = 0
  let sizeB = 0
  for (const v of A.values()) sizeA += v
  for (const v of B.values()) sizeB += v
  if (sizeA + sizeB === 0) return 0
  let inter = 0
  for (const [k, v] of A) inter += Math.min(v, B.get(k) ?? 0)
  return (2 * inter) / (sizeA + sizeB)
}

export function maxPairDice(titles: string[]): number {
  let max = 0
  for (let i = 0; i < titles.length; i++) for (let j = i + 1; j < titles.length; j++) max = Math.max(max, dice(titles[i], titles[j]))
  return max
}

/** いちばん似ている題名と、その値 */
export function mostSimilar(title: string, others: readonly string[]): { d: number; t: string } {
  let worst = { d: 0, t: '' }
  for (const t of others) {
    const d = dice(title, t)
    if (d > worst.d) worst = { d, t }
  }
  return worst
}
