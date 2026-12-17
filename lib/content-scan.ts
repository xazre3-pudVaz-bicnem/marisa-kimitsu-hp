/**
 * サイトの文章の決まりの検査（lib/content-guard.ts）を、ページ・部品・データ・ブログの記事の全部にかける。
 * scripts/check-content.ts（表示用）と lib/__tests__/content.test.ts（npm test で止める）で共通。
 * 料金の直書き（data/menu.ts に無い「¥x,xxx」）と、営業時間の直書きが店の事実と違うところ（2026-12-16）もここで見る
 */
import fs from 'node:fs'
import path from 'node:path'
import { checkText, stripCodeComments, unknownPrices, wrongHours, type GuardHit } from './content-guard'

export { ALLOWED_PRICES } from './content-guard'

// 検査しないファイル（決まりそのものを書いたファイル・自動投稿のプロンプト（禁止の言葉を並べている））
const SKIP = [
  'lib/content-guard.ts',
  'lib/content-scan.ts',
  'scripts/check-content.ts',
  'lib/autopost/generate.ts',
  'lib/autopost/topics.ts',
  'lib/autopost/verify.ts',
  'lib/autopost/season-guard.ts',
]

export type ScanRow = { file: string; line: number; hit: GuardHit }
export type PriceRow = { file: string; line: number; text: string }

function walk(dir: string, exts: string[]): string[] {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) return e.name === '__tests__' || e.name === 'node_modules' ? [] : walk(p, exts)
    return exts.some((x) => e.name.endsWith(x)) ? [p] : []
  })
}

export function scanSite(root: string): { files: string[]; rows: ScanRow[]; priceRows: PriceRow[]; hourRows: PriceRow[] } {
  const skip = new Set(SKIP.map((p) => path.join(root, p)))
  const files = [
    ...walk(path.join(root, 'app'), ['.tsx', '.ts']),
    ...walk(path.join(root, 'components'), ['.tsx', '.ts']),
    ...walk(path.join(root, 'data'), ['.ts']),
    ...walk(path.join(root, 'lib'), ['.ts']).filter((f) => !f.includes(`${path.sep}autopost${path.sep}`) || f.endsWith('site-pages.ts')),
    ...walk(path.join(root, 'content', 'blog'), ['.md']),
  ].filter((f) => !skip.has(f))

  const rows: ScanRow[] = []
  const priceRows: PriceRow[] = []
  const hourRows: PriceRow[] = []
  for (const file of files) {
    const raw = fs.readFileSync(file, 'utf8')
    const text = file.endsWith('.md') ? raw : stripCodeComments(raw)
    const lineOf = (idx: number) => text.slice(0, idx).split('\n').length
    const rel = path.relative(root, file)
    for (const hit of checkText(text)) rows.push({ file: rel, line: lineOf(hit.index), hit })
    // 「¥4,500」「4,500円」の形の金額が data/menu.ts に無ければ知らせる（直書きの古い料金を見つける。予算の上限は除く）
    for (const p of unknownPrices(text)) priceRows.push({ file: rel, line: lineOf(p.index), text: p.text })
    // 「0時まで営業」「最終受付23時」などが lib/constants.ts の営業時間と違えば知らせる（営業時間が変わったときの直し忘れを見つける）
    for (const h of wrongHours(text)) hourRows.push({ file: rel, line: lineOf(h.index), text: h.text })
  }
  return { files, rows, priceRows, hourRows }
}
