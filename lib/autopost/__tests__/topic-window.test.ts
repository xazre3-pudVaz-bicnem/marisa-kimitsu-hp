// 題材の補充の見込み（計画の題材がある日）と、続けて失敗した題材を外す試験（2026-12-16 レビュー）。API・Blob は使わない。実行：npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { failedTopicsRecent, windowFor } from '../topics'
import { PLAN_ENDS, PLAN_TOPICS } from '../plan'
import { memoryBlobOps } from '../blob'

test('見込み：計画の外の日は、もとのとおり「未使用の数の日数あと」から', () => {
  assert.deepEqual(windowFor(30), { from: 30, to: 75 })
  // 計画を全部使い終えたあとは、計画が無いのと同じ
  assert.deepEqual(windowFor(30, { today: '2027-04-01', used: PLAN_TOPICS.map((t) => t.slug) }), { from: 30, to: 75 })
})

test('見込み：計画のあいだは、計画の題材を使う日の分だけ遅くなる', () => {
  const w = windowFor(30, { today: '2026-12-17', used: [] })
  assert.ok(w.from > 30, `計画のあいだの見込み ${w.from} 日`)
  // 計画の終わり（2027-03-16）までの日のうち、計画の題材が使わない日は 90 − 50 = 約 40 日。30 本はその中か、少しあとで使い終わる
  const daysToEnd = Math.round((Date.parse(PLAN_ENDS) - Date.parse('2026-12-17')) / 86400000)
  assert.ok(w.from <= daysToEnd + 30, `見込みが遅すぎる（${w.from} 日）`)
  assert.equal(w.to - w.from, 45)
})

test('続けて失敗した題材：今日と前の 3 日の失敗を外す（それより前は外さない）', async () => {
  const ops = memoryBlobOps()
  const put = (path: string, body: object) => ops.create(path, JSON.stringify(body), 'application/json')
  await put('blog/runs/2026-12-17/103000-daily-failed-plan-topic-a.json', { attempts: [{ ok: false, topicId: 'plan-topic-a' }] })
  await put('blog/runs/2026-12-15/103000-daily-published-auto-ok.json', { attempts: [{ ok: false, topicId: 'plan-topic-b' }, { ok: true, topicId: 'auto-ok' }] })
  await put('blog/runs/2026-12-12/103000-daily-failed-old-topic.json', { attempts: [{ ok: false, topicId: 'old-topic' }] })
  const ids = await failedTopicsRecent(ops, '2026-12-18')
  assert.deepEqual(ids.sort(), ['plan-topic-a', 'plan-topic-b'])
})
