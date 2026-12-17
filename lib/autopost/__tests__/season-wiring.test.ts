// 季節の確かめ（第4回）の配線の試験。実行：npx tsx --test lib/autopost/__tests__/*.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { TOPICS, pickTopic, countUnusedTopics, seasonDeferredTopics, type AutoTopic } from '../generate'
import { buildTopicPrompt, validateCandidates, isRetiredTopic } from '../topics'
import { PLAN_TOPICS } from '../plan'

// 手の題材と 90 日の計画の題材（2026-12-16 から）を使い終えたあと（自動の題材だけが残る）
const usedAllStatic = [...TOPICS, ...PLAN_TOPICS].map((t) => t.slug)
const auto = (slug: string, title: string, tags: string[], createdAt: string): AutoTopic => ({
  title, slug, category: 'beginner', tags, source: 'auto', createdAt, factsUsed: ['hours'], searchIntent: '試験用の検索意図です',
})
const rainy = auto('rainy-body', '梅雨どきの体の重さ：湿気が続く日のだるさとのつき合い方', ['梅雨 体 重さ', '湿気 だるさ'], '2026-12-01T00:00:00Z')
const plain = auto('plain-topic', '長時間の運転のあとに首まわりが固まるとき', ['運転 首 こり', 'もみほぐし'], '2026-12-02T00:00:00Z')

test('選ぶ：季節が合わない古い題材を飛ばし、次の季節に合う題材を選ぶ', () => {
  assert.equal(pickTopic(usedAllStatic, [rainy, plain], [], '2026-12-07')?.slug, 'plain-topic')
  // 季節が来たら、古い順で先に選ばれる（位置はそのまま）
  assert.equal(pickTopic(usedAllStatic, [rainy, plain], [], '2027-06-10')?.slug, 'rainy-body')
})

test('飛ばした題材は使わないことにも失敗にもならない（数えるだけ）', () => {
  const d = seasonDeferredTopics(usedAllStatic, [rainy, plain], '2026-12-07')
  assert.deepEqual(d.map((t) => t.slug), ['rainy-body'])
  assert.equal(isRetiredTopic('rainy-body'), false)
  // 失敗扱い（avoid）にもならない：avoid を渡さなくても、季節が来れば選べる
  assert.equal(pickTopic(usedAllStatic, [rainy], [], '2027-06-01')?.slug, 'rainy-body')
})

test('補充の数え：季節の外の題材は数えない', () => {
  assert.equal(countUnusedTopics(usedAllStatic, [rainy, plain], '2026-12-07'), 1)
  assert.equal(countUnusedTopics(usedAllStatic, [rainy, plain], '2027-06-10'), 2)
})

test('生成：記事になる期間に合わない候補を、理由つきで落とす', () => {
  const cand = (title: string, slug: string, tags: string[]) => ({ title, slug, category: 'beginner', tags, factsUsed: ['hours'], searchIntent: '試験のための検索意図です' })
  const v = validateCandidates(
    [cand('梅雨の湿気で体がだるい日の過ごし方と整え方', 'rainy-day-body-care', ['梅雨 だるさ', '湿気 体'])],
    { posts: [], auto: [], now: new Date('2026-12-07T03:00:00Z') },
  )
  assert.equal(v.accepted.length, 0)
  assert.match(v.rejected[0].reasons.join('\n'), /季節が合わない（梅雨.*月。この題材は\d+月〜\d+月ごろに記事になる）/)
  const ok = validateCandidates(
    [cand('冬の乾燥で肌も体もこわばる日の過ごし方と整え方', 'winter-dry-body-care', ['冬 乾燥 体', '乾燥 こわばり'])],
    { posts: [], auto: [], now: new Date('2026-12-07T03:00:00Z') },
  )
  assert.deepEqual(ok.rejected.filter((r) => r.reasons.some((x) => x.startsWith('季節が合わない'))), [])
})

test('プロンプト：季節の一文があり、全部の季節を並べた例が無い', () => {
  const { system, user } = buildTopicPrompt({ posts: [], auto: [], avoid: [], today: '2026-12-07', n: 16 })
  assert.match(user, /題材は 12月〜.*月ごろに記事になります/)
  assert.ok(!system.includes('寒暖差・乾燥・冷房・梅雨'))
})
