/**
 * サイトの文章の決まりの検査（lib/content-guard.ts）を、ページ・部品・データ・ブログの記事の全部にかける（中身は lib/content-scan.ts）。
 *   npm run check:content                     … error か、料金表に無い金額か、店の事実と違う営業時間があれば終了コード 1
 *   npx tsx scripts/check-content.ts --warn   … warn も表示する
 * 同じ検査は npm test（lib/__tests__/content.test.ts）でも走る
 */
import path from 'node:path'
import { scanSite, type ScanRow } from '../lib/content-scan'

const ROOT = path.resolve(__dirname, '..')
const showWarn = process.argv.includes('--warn')

const { files, rows, priceRows, hourRows } = scanSite(ROOT)
const errors = rows.filter((r) => r.hit.severity === 'error')
const warns = rows.filter((r) => r.hit.severity === 'warn')

const byFile = (list: ScanRow[]) => {
  const map = new Map<string, ScanRow[]>()
  for (const r of list) map.set(r.file, [...(map.get(r.file) ?? []), r])
  return map
}

for (const [file, list] of byFile(showWarn ? rows : errors)) {
  console.log(`\n${file}`)
  for (const r of list) console.log(`  ${r.line}: [${r.hit.severity}:${r.hit.rule}] 「${r.hit.match}」 … ${r.hit.context}`)
}
if (priceRows.length) {
  console.log('\n料金表に無い金額（data/menu.ts と合っているか確かめる）:')
  for (const p of priceRows) console.log(`  ${p.file}:${p.line} ${p.text}`)
}

if (hourRows.length) {
  console.log('\n店の事実（lib/constants.ts の SHOP_INFO）と違う営業時間:')
  for (const h of hourRows) console.log(`  ${h.file}:${h.line} ${h.text}`)
}

const ruleCount = new Map<string, number>()
for (const r of errors) ruleCount.set(r.hit.rule, (ruleCount.get(r.hit.rule) ?? 0) + 1)
console.log(
  `\n検査したファイル ${files.length}・error ${errors.length}・warn ${warns.length}・料金表に無い金額 ${priceRows.length}・違う営業時間 ${hourRows.length}` +
    (errors.length ? `（${[...ruleCount].map(([k, v]) => `${k} ${v}`).join('・')}）` : ''),
)
process.exit(errors.length || priceRows.length || hourRows.length ? 1 : 0)
