// 90 日の計画（lib/autopost/plan.ts）の試験。実行：npm test
// 計画の題材は人が選んだものだが、自動の題材と同じ検査に通ることを確かめる（題材を足す・直すときもこの試験に通す）
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readLocalPosts } from '@/lib/blog'
import { REDIRECTED_BLOG_SLUGS } from '@/lib/redirected-slugs'
import { TOPICS, countUnusedTopics, pickTopic, topicInSeason, topicPassesGuard, type AutoTopic, type PostMeta } from '../generate'
import { validateCandidates } from '../topics'
import { PLAN_ENDS, PLAN_STARTS, PLAN_TOPICS } from '../plan'
import { CONSOLIDATED_TOPICS } from '../consolidated'
import { DICE_THRESHOLD, dice } from '../similarity'

/**
 * 2026-12-16 に本番の Blob にあった自動投稿の記事 10 本（公開されていた題名）。
 * 3 本は content/blog の同じ slug の記事で直し、7 本は data/redirects.json で固定ページへ転送した。
 * 自動投稿は、この題名とも似すぎる題材を選ばない（generate.ts の pickTopic・existingTitles）
 */
const BLOB_POSTS_2026_12_16: PostMeta[] = [
  { date: '2026-12-07', slug: 'kimitsu-head-spa-guide-20261207', title: '君津のヘッドスパ・ヘッドケアとは：MARISAのドライ式ヘッドケアについて' },
  { date: '2026-12-08', slug: 'winter-body-heaviness-care', title: '冬の体が重だるい理由と、もみほぐしで身体をほぐすヒント' },
  { date: '2026-12-09', slug: 'neck-stiffness-selfcare-and-salon', title: '首こりが続くときのセルフケアと、サロンでのもみほぐしの使い分け方' },
  { date: '2026-12-10', slug: 'sports-fatigue-relaxation-care', title: 'スポーツ後の疲れが残りやすい理由と、リラクゼーションケアの活用の仕方' },
  { date: '2026-12-11', slug: 'cold-feet-winter-reflexology', title: '冷えやすい足先のケア：足つぼ・リフレクソロジーを活用する冬の過ごし方' },
  { date: '2026-12-12', slug: 'acupuncture-vs-momihogushi-guide', title: '鍼灸とマッサージ・もみほぐしの違いとは：自分に合うケアを選ぶための基礎知識' },
  { date: '2026-12-13', slug: 'beauty-acupuncture-beginners-faq', title: '美容鍼を初めて受ける前に知っておきたいこと：よくある疑問をまとめて解説' },
  { date: '2026-12-14', slug: 'momihogushi-pressure-how-to-choose', title: 'もみほぐしの「強さ」はどう選ぶ？自分に合った圧のオーダー方法' },
  { date: '2026-12-15', slug: 'chronic-fatigue-care-rhythm', title: '疲れが慢性化しているかもと感じたときに見直したい、身体ケアのリズムの作り方' },
  { date: '2026-12-16', slug: 'winter-posture-back-care', title: '冬に背中が丸まりやすい理由と、姿勢が気になるときのもみほぐし活用法' },
].map((p) => ({ ...p, tags: [], category: 'care' }) as PostMeta)

const LOCAL_POSTS: PostMeta[] = readLocalPosts().map(({ slug, title, tags, category, date }) => ({ slug, title, tags, category, date }))
const POSTS = [...LOCAL_POSTS, ...BLOB_POSTS_2026_12_16]
const STATIC_USED = TOPICS.map((t) => t.slug)

const auto = (slug: string, title: string, tags: string[], createdAt = '2026-12-01T00:00:00Z'): AutoTopic => ({
  title, slug, category: 'lifestyle', tags, source: 'auto', createdAt, factsUsed: ['hours'], searchIntent: '試験用の検索意図です',
})
const FRESH = auto('fresh-auto-topic', '長い運転のあとに、首と肩まわりをほぐす時間をつくる', ['運転 首 肩', 'もみほぐし'])

/** "YYYY-MM-DD" に日数を足す */
const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10)

test('計画：slug が重ならず、日付が順に並び、期間の中にある', () => {
  const slugs = PLAN_TOPICS.map((t) => t.slug)
  assert.equal(new Set(slugs).size, slugs.length, 'slug が重なっている')
  for (const s of slugs) {
    assert.ok(!REDIRECTED_BLOG_SLUGS.has(s), `「${s}」は固定ページへ転送している記事の URL`)
    assert.ok(!STATIC_USED.includes(s), `「${s}」は手の題材と同じ`)
    assert.ok(!CONSOLIDATED_TOPICS.some((c) => c.slug === s), `「${s}」は固定ページにまとめた題材と同じ`)
    assert.ok(!POSTS.some((p) => p.slug === s), `「${s}」は既にある記事と同じ`)
  }
  for (let i = 1; i < PLAN_TOPICS.length; i++) {
    assert.ok(PLAN_TOPICS[i - 1].notBefore < PLAN_TOPICS[i].notBefore, `日付の順：${PLAN_TOPICS[i - 1].notBefore} → ${PLAN_TOPICS[i].notBefore}`)
  }
  assert.equal(PLAN_TOPICS[0].notBefore, PLAN_STARTS)
  assert.ok(PLAN_TOPICS.every((t) => /^\d{4}-\d{2}-\d{2}$/.test(t.notBefore) && t.notBefore >= PLAN_STARTS && t.notBefore <= PLAN_ENDS))
  assert.ok(PLAN_TOPICS.length >= 45, `計画の題材が少ない（${PLAN_TOPICS.length} 本）`)
})

test('計画：どの題材も、自動の題材と同じ検査に通る（文章の決まり・禁止の言葉・固定ページの検索語・題名の似かた・季節）', () => {
  const failures: string[] = []
  for (const t of PLAN_TOPICS) {
    const candidate = { title: t.title, slug: t.slug, category: t.category, tags: t.tags, factsUsed: ['business'], searchIntent: t.searchIntent }
    const v = validateCandidates([candidate], {
      posts: POSTS,
      auto: [],
      plan: [],
      now: new Date(`${t.notBefore}T00:00:00+09:00`),
      win: { from: 0, to: 30 },
    })
    for (const r of v.rejected) failures.push(`${t.notBefore}「${t.title}」：${r.reasons.join('／')}`)
    if (!topicPassesGuard(t)) failures.push(`${t.notBefore}「${t.title}」：文章の決まり`)
    if (!topicInSeason(t, t.notBefore)) failures.push(`${t.notBefore}「${t.title}」：その日に季節が合わない`)
  }
  assert.deepEqual(failures, [])
})

test('計画：題材どうしも似すぎない（Dice < 0.50）', () => {
  const pairs: string[] = []
  for (let i = 0; i < PLAN_TOPICS.length; i++) {
    for (let j = i + 1; j < PLAN_TOPICS.length; j++) {
      const d = dice(PLAN_TOPICS[i].title, PLAN_TOPICS[j].title)
      if (d >= DICE_THRESHOLD) pairs.push(`${d.toFixed(2)}「${PLAN_TOPICS[i].title}」「${PLAN_TOPICS[j].title}」`)
    }
  }
  assert.deepEqual(pairs, [])
})

test('選ぶ：手の題材の次に、計画の題材を日付の順に使う（自動の題材より先）', () => {
  for (let i = 0; i < PLAN_TOPICS.length; i++) {
    const used = [...STATIC_USED, ...PLAN_TOPICS.slice(0, i).map((t) => t.slug)]
    const titles = [...POSTS.map((p) => p.title), ...PLAN_TOPICS.slice(0, i).map((t) => t.title)]
    const got = pickTopic(used, [FRESH], [], PLAN_TOPICS[i].notBefore, { existingTitles: titles })
    assert.equal(got?.slug, PLAN_TOPICS[i].slug, `${PLAN_TOPICS[i].notBefore} に選ばれる題材`)
  }
})

test('選ぶ：前の日の計画の題材が書けなかったら、次の日にそれを先に使う', () => {
  const got = pickTopic(STATIC_USED, [FRESH], [], PLAN_TOPICS[1].notBefore)
  assert.equal(got?.slug, PLAN_TOPICS[0].slug)
  // その日に失敗した題材（avoid）は飛ばして、次の計画の題材
  const next = pickTopic(STATIC_USED, [FRESH], [PLAN_TOPICS[0].slug], PLAN_TOPICS[1].notBefore)
  assert.equal(next?.slug, PLAN_TOPICS[1].slug)
})

test('選ぶ：計画の前と、計画の題材が無い日は、自動の題材を使う', () => {
  assert.equal(pickTopic(STATIC_USED, [FRESH], [], addDays(PLAN_STARTS, -1))?.slug, FRESH.slug)
  assert.equal(countUnusedTopics(STATIC_USED, [], addDays(PLAN_STARTS, -1)), 0)
  assert.equal(countUnusedTopics(STATIC_USED, [], PLAN_STARTS), 1)
  // 計画の題材が無い日（その日までの計画を使い終えている）
  const dates = new Set(PLAN_TOPICS.map((t) => t.notBefore))
  let gap = PLAN_STARTS
  while (dates.has(gap)) gap = addDays(gap, 1)
  assert.ok(gap <= PLAN_ENDS, '計画の期間の中に、題材の無い日がある')
  const usedUpToGap = PLAN_TOPICS.filter((t) => t.notBefore <= gap).map((t) => t.slug)
  assert.equal(pickTopic([...STATIC_USED, ...usedUpToGap], [FRESH], [], gap)?.slug, FRESH.slug)
})

test('選ぶ：転送している記事の slug と、既にある記事と似すぎる題名の題材は選ばない', () => {
  const allUsed = [...STATIC_USED, ...PLAN_TOPICS.map((t) => t.slug)]
  const after = addDays(PLAN_ENDS, 30)
  const redirectedSlug = [...REDIRECTED_BLOG_SLUGS][0]
  assert.ok(redirectedSlug, '転送している記事がある')
  const redirected = auto(redirectedSlug, '旅行の前の日に、荷造りで疲れた腕と肩まわりを休める', ['旅行 前日 腕 肩', '荷造り 疲れ'])
  assert.equal(pickTopic(allUsed, [redirected, FRESH], [], after)?.slug, FRESH.slug)
  assert.equal(countUnusedTopics(allUsed, [redirected, FRESH], after), 1)

  const similar = auto('pressure-order-again', 'もみほぐしの「強さ」はどう選ぶ？自分に合った圧のオーダーの仕方', ['もみほぐし 強さ', '圧 伝え方'])
  assert.ok(dice(similar.title, BLOB_POSTS_2026_12_16[7].title) >= DICE_THRESHOLD)
  assert.equal(pickTopic(allUsed, [similar, FRESH], [], after, { existingTitles: POSTS.map((p) => p.title) })?.slug, FRESH.slug)
  // 題名を渡さなければ（前の動き）、似ていても選ばれる
  assert.equal(pickTopic(allUsed, [similar, FRESH], [], after)?.slug, similar.slug)
})

test('生成：計画の題材・まとめた題材・転送している URL と同じ slug や似た題名の候補を落とす', () => {
  const p = PLAN_TOPICS[5]
  const c = CONSOLIDATED_TOPICS[0]
  const redirectedSlug = [...REDIRECTED_BLOG_SLUGS][0]
  const cand = (title: string, slug: string) => ({ title, slug, category: 'lifestyle', tags: ['試験 キーワード', '試験'], factsUsed: ['hours'], searchIntent: '試験のための検索意図です' })
  const v = validateCandidates(
    [
      cand('はじめての題名で、どこにも無い切り口を確かめる試験', p.slug),
      cand(p.title, 'plan-title-copy'),
      cand('まだどこにも無い切り口を、べつの言い方で確かめる', c.slug),
      cand('転送している記事の URL を使わないことを確かめる', redirectedSlug),
    ],
    { posts: [], auto: [], now: new Date('2026-12-16T03:00:00Z') },
  )
  const reasons = v.rejected.map((r) => r.reasons.join('／'))
  assert.equal(v.accepted.length, 0, JSON.stringify(v.accepted.map((a) => a.title)))
  assert.match(reasons[0], /slug「.+」は使用済み/)
  assert.match(reasons[1], /題名が「.+」と似すぎ/)
  // まとめた題材の記事の多くは固定ページへ転送しているので、理由はどちらか
  assert.match(reasons[2], /slug「.+」は(使用済み|固定ページへ転送している記事の URL)/)
  assert.match(reasons[3], /固定ページへ転送している記事の URL/)
})
