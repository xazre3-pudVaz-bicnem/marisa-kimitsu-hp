/**
 * lib/autopost/site-pages.ts を、各ページの metadata の title から作り直す（2026-12-16）。
 * 実行：npx tsx scripts/gen-site-pages.tsx（固定ページを足す・消す・題名を変えたあと）。
 * / と /blog は除く（題材の重なりの確かめに使わない）。店名の部分（｜MARISA 君津店 など）は外す。
 * 2026-12-16 から、各ページの中のよくある質問（ソースの `q: '…'`）も SITE_FAQS に書き出す（/ を含む。題材のプロンプトに渡し、
 * ページが答えている疑問を題材にさせない。題名の似かたでは言い換えの重なりを拾えないため）
 */
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { SITE_ROUTES } from '../data/site-routes'
import { faqQuestions } from '../lib/autopost/faq-extract'

const SKIP = new Set(['/', '/blog'])
const SUFFIX = /\s*｜\s*(?:もみほぐし・)?MARISA(?:\s*君津店)?\s*$/

async function main() {
  const rows: { href: string; title: string }[] = []
  const faqs: { href: string; q: string }[] = []
  for (const r of SITE_ROUTES) {
    const file = path.join(process.cwd(), 'app', r.path, 'page.tsx')
    for (const q of faqQuestions(fs.readFileSync(file, 'utf8'))) faqs.push({ href: r.path, q })
  }
  for (const r of SITE_ROUTES) {
    if (SKIP.has(r.path)) continue
    const file = path.join(process.cwd(), 'app', r.path, 'page.tsx')
    const mod = await import(pathToFileURL(file).href)
    const t = mod.metadata?.title
    const raw = typeof t === 'string' ? t : t?.absolute ?? t?.default
    if (!raw) throw new Error(`title が読めない：${r.path}`)
    rows.push({ href: r.path, title: String(raw).replace(SUFFIX, '').trim() })
  }
  rows.sort((a, b) => a.href.localeCompare(b.href))
  faqs.sort((a, b) => a.href.localeCompare(b.href))
  const out = `/**
 * サイトの固定ページ（題材の候補を作るときに Claude に渡し、題名の似かたも確かめる。lib/autopost/topics.ts）。
 * scripts/gen-site-pages.tsx が、app 以下の各 page.tsx の metadata の title（店名の部分を除く）から作る（最後に作った日：2026-12-16）。
 * / と /blog は除く。ページを足した・消した・題名を変えたときは、npx tsx scripts/gen-site-pages.tsx で作り直す
 * （固定ページが答えている疑問を、ブログの題材にしないため。1つの検索意図に1つの URL。lib/__tests__/site.test.ts が食い違いを止める）
 */
export const SITE_PAGES: { href: string; title: string }[] = [
${rows.map((r) => `  { href: '${r.href}', title: '${r.title.replace(/'/g, "\\'")}' },`).join('\n')}
]

/** 各ページの中のよくある質問（同じ疑問はページが答えている。題材のプロンプトに渡す） */
export const SITE_FAQS: { href: string; q: string }[] = [
${faqs.map((r) => `  { href: '${r.href}', q: '${r.q.replace(/'/g, "\\'")}' },`).join('\n')}
]
`
  fs.writeFileSync(path.join(process.cwd(), 'lib/autopost/site-pages.ts'), out)
  console.log(`lib/autopost/site-pages.ts：${rows.length} ページ・よくある質問 ${faqs.length} 件`)
}
main().catch((e) => {
  console.error(e)
  process.exit(1)
})
