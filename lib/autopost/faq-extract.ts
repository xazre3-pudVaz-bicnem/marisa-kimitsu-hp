/**
 * 固定ページのソース（app/…/page.tsx）から、よくある質問の文を拾う（2026-12-16）。
 * scripts/gen-site-pages.tsx が lib/autopost/site-pages.ts の SITE_FAQS を作るときと、
 * lib/__tests__/site.test.ts が SITE_FAQS の古さを確かめるときに使う。
 *   `q: '…'` と `q: \`…\`` を拾う。テンプレートの ${…} は「…」にする（数字などが入る所）
 */
export function faqQuestions(src: string): string[] {
  const out: string[] = []
  for (const m of src.matchAll(/\bq:\s*(['`])((?:(?!\1)[^\\]|\\.)+)\1/g)) {
    const q = m[2].replace(/\$\{[^}]*\}/g, '…').replace(/\\(.)/g, '$1').trim()
    if (q && !out.includes(q)) out.push(q)
  }
  return out
}
