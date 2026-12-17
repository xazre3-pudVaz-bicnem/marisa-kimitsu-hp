// サイトのページ・転送・内部リンクの試験（2026-12-16）。実行：npm test（リポジトリのいちばん上で）
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { SITE_ROUTES } from '../../data/site-routes'
import { NAV_ITEMS } from '../constants'
import { DEFAULT_PILLARS, PILLAR_LINKS } from '../pillar-links'
import { CATEGORY_NAMES } from '../blog'
import { SITE_FAQS, SITE_PAGES } from '../autopost/site-pages'
import { faqQuestions } from '../autopost/faq-extract'
import { buildTopicPrompt } from '../autopost/topics'

const ROOT = process.cwd()
type Redirect = { source: string; destination: string; reason: string }
const REDIRECTS: Redirect[] = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/redirects.json'), 'utf8'))
const SOURCES = new Set(REDIRECTS.map((r) => r.source))

/** 検索に出さないが、あってよい固定ページ */
const NOINDEX_PAGES = ['/privacy']

/** app/ の固定ページ（[slug] などの動くページと api は除く） */
function appStaticPages(): string[] {
  const out: string[] = []
  const walk = (dir: string, segs: string[]) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory()) {
        if ((segs.length === 0 && e.name === 'api') || e.name.startsWith('_') || e.name === '__tests__') continue
        walk(path.join(dir, e.name), e.name.startsWith('(') ? segs : [...segs, e.name])
      } else if (/^page\.(tsx|ts|jsx|js|mdx)$/.test(e.name)) {
        const p = '/' + segs.join('/')
        if (!p.includes('[')) out.push(p)
      }
    }
  }
  walk(path.join(ROOT, 'app'), [])
  return out.sort()
}

/** content/blog の記事の slug（Vercel Blob の記事は試験では読めない） */
const LOCAL_POST_SLUGS = fs
  .readdirSync(path.join(ROOT, 'content/blog'))
  .filter((f) => f.endsWith('.md'))
  .map((f) => String(matter(fs.readFileSync(path.join(ROOT, 'content/blog', f), 'utf8')).data.slug ?? f.replace(/\.md$/, '')))

/** リンクしてよい行き先 */
const LIVE = new Set<string>([
  ...SITE_ROUTES.map((r) => r.path),
  ...NOINDEX_PAGES,
  ...LOCAL_POST_SLUGS.map((s) => `/blog/${s}`),
  ...Object.keys(CATEGORY_NAMES).map((c) => `/blog/category/${c}`),
])
const isLive = (href: string) => LIVE.has(href.split(/[?#]/)[0].replace(/(.)\/$/, '$1'))

test('SITE_ROUTES（sitemap.xml の元）は app/ の固定ページと同じ（検索に出さないページを除く）', () => {
  const routes = SITE_ROUTES.map((r) => r.path).sort()
  assert.equal(new Set(routes).size, routes.length, 'SITE_ROUTES に同じパスが2つある')
  assert.deepEqual(routes, appStaticPages().filter((p) => !NOINDEX_PAGES.includes(p)))
  for (const r of SITE_ROUTES) {
    assert.match(r.lastModified, /^\d{4}-\d{2}-\d{2}$/, r.path)
    assert.ok(r.priority > 0 && r.priority <= 1, r.path)
  }
})

test('転送：転送元は重ならない・連鎖しない・転送先がある・転送元のページや記事は残っていない', () => {
  assert.equal(SOURCES.size, REDIRECTS.length, '同じ転送元が2つある')
  const pages = new Set(appStaticPages())
  for (const r of REDIRECTS) {
    assert.ok(!SOURCES.has(r.destination), `連鎖：${r.source} → ${r.destination}（転送先がまた転送される）`)
    assert.ok(isLive(r.destination), `転送先が無い：${r.source} → ${r.destination}`)
    assert.ok(!pages.has(r.source), `転送元のページが app/ に残っている（表示されない）：${r.source}`)
    assert.ok(r.reason, `理由が無い：${r.source}`)
  }
  for (const s of LOCAL_POST_SLUGS) assert.ok(!SOURCES.has(`/blog/${s}`), `転送元の記事が content/blog に残っている：${s}`)
  for (const r of SITE_ROUTES) assert.ok(!SOURCES.has(r.path), `転送元が SITE_ROUTES にある：${r.path}`)
})

/** ソースの中の内部リンク（href="/…"・href: '/…'・Markdown の](/…)）。${} を含むものと、拡張子のあるファイルは除く */
function internalLinks(): { file: string; href: string }[] {
  const out: { file: string; href: string }[] = []
  const walk = (dir: string): string[] =>
    fs.existsSync(dir)
      ? fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
          const p = path.join(dir, e.name)
          if (e.isDirectory()) return e.name === '__tests__' || e.name === 'node_modules' ? [] : walk(p)
          return /\.(tsx?|md)$/.test(e.name) ? [p] : []
        })
      : []
  const files = ['app', 'components', 'data', 'lib', 'content/blog'].flatMap((d) => walk(path.join(ROOT, d)))
  const re = /href(?:=\{?|:\s*)["'`](\/[^"'`\s]*)["'`]|\]\((\/[^)\s]*)\)/g
  for (const f of files) {
    const src = fs.readFileSync(f, 'utf8')
    for (const m of src.matchAll(re)) {
      const href = m[1] ?? m[2]
      // ${} を含む・ファイル（画像など）・日本語の仮の例（プロンプトの「(/パス)」）は除く
      if (href.includes('${') || /\.[a-z0-9]{2,5}$/i.test(href.split(/[?#]/)[0]) || /[^\x00-\x7f]/.test(href)) continue
      out.push({ file: path.relative(ROOT, f), href })
    }
  }
  return out
}

test('内部リンクの行き先がある（転送元・消したページへのリンクが無い）', () => {
  const bad = internalLinks()
    .filter((l) => !isLive(l.href))
    .map((l) => `${l.file} → ${l.href}${SOURCES.has(l.href.split(/[?#]/)[0]) ? '（転送元）' : ''}`)
  assert.deepEqual(bad, [])
})

test('ナビ・記事の柱のリンク・題材の固定ページの行き先がある', () => {
  const navHrefs = NAV_ITEMS.flatMap((i) => [i.href, ...('children' in i && i.children ? i.children.map((c) => c.href) : [])])
  for (const href of [...navHrefs, ...PILLAR_LINKS.map((p) => p.href), ...DEFAULT_PILLARS.map((p) => p.href)]) {
    assert.ok(isLive(href), `行き先が無い：${href}`)
  }
  for (const p of SITE_PAGES) assert.ok(isLive(p.href), `SITE_PAGES の行き先が無い：${p.href}`)
})

test('題材の固定ページ（SITE_PAGES）は、/・/blog を除く固定ページを全部持つ', () => {
  const want = SITE_ROUTES.map((r) => r.path).filter((p) => p !== '/' && p !== '/blog').sort()
  assert.deepEqual(SITE_PAGES.map((p) => p.href).sort(), want)
})

test('題材のプロンプトに渡す、ページの中のよくある質問（SITE_FAQS）が今のページと同じ', () => {
  // 食い違ったら npx tsx scripts/gen-site-pages.tsx で作り直す
  const want = SITE_ROUTES.flatMap((r) =>
    faqQuestions(fs.readFileSync(path.join(ROOT, 'app', r.path, 'page.tsx'), 'utf8')).map((q) => ({ href: r.path, q })),
  ).sort((a, b) => a.href.localeCompare(b.href))
  assert.ok(want.length > 100, `よくある質問が少なすぎる（${want.length} 件。拾い方が壊れていないか）`)
  assert.deepEqual(SITE_FAQS, want)
})

test('題材のプロンプトに、ページの中のよくある質問が入る（言い換えの重なりを避けるため）', () => {
  const { user } = buildTopicPrompt({ posts: [], auto: [], avoid: [], today: '2026-12-16', n: 16 })
  assert.match(user, /## 固定ページの中のよくある質問/)
  assert.ok(user.includes('- 話さずに過ごしてもいいですか？眠ってしまっても大丈夫ですか？（/faq）'))
  assert.ok(user.includes('- うつ伏せが苦手です。ほかの体勢でも受けられますか？（/symptom/lower-back）'))
  // 同じ文は1行にまとめる
  assert.equal(user.split('\n').filter((l) => l.startsWith('- 駐車場はありますか？（')).length, 1)
})

test('/faq が「ほかのページで構造化データにしている」として外す質問は、そのページが本当に持っている（2026-12-16 レビュー）', () => {
  const src = fs.readFileSync(path.join(ROOT, 'app/faq/page.tsx'), 'utf8')
  const block = src.match(/const MARKED_UP_ELSEWHERE[^{]*\{([\s\S]*?)\n\}/)?.[1] ?? ''
  const entries = [...block.matchAll(/^\s*'([^']+)':\s*'([^']+)'/gm)].map((m) => ({ q: m[1], href: m[2] }))
  assert.ok(entries.length >= 5, '外す質問の一覧が読めない')
  for (const { q, href } of entries) {
    const page = fs.readFileSync(path.join(ROOT, 'app', href, 'page.tsx'), 'utf8')
    assert.ok(page.includes('faqSchema('), `${href} は FAQPage を出していない（「${q}」が構造化データに入らない）`)
    const stem = q.replace(/[？?]$/, '')
    assert.ok(
      SITE_FAQS.some((f) => f.href === href && f.q.startsWith(stem)),
      `${href} に「${q}」の質問が無い`,
    )
  }
})
