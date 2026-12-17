// 「今日は何時まで受け付けているか」の表示の試験（2026-12-16）。実行：npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { statusAt } from '../../components/ui/TodayStatus'

// 日本時間の日時 → Date
const jst = (s: string) => new Date(`${s}+09:00`)

test('最終受付は分まで比べる：23:00 ちょうどは受付中、23:01 は終了', () => {
  assert.match(statusAt(jst('2026-12-17T09:59:00')).main, /10:00 から営業します/)
  assert.match(statusAt(jst('2026-12-17T10:00:00')).main, /営業時間内/)
  assert.match(statusAt(jst('2026-12-17T23:00:00')).main, /営業時間内/)
  assert.match(statusAt(jst('2026-12-17T23:01:00')).main, /受付は終了/)
})

test('年末年始（12/26〜1/5）は「営業時間内」と言わず、予約ページのカレンダーを案内する', () => {
  for (const d of ['2026-12-26T15:00:00', '2026-12-31T12:00:00', '2027-01-05T20:00:00']) {
    const s = statusAt(jst(d))
    assert.match(s.main, /年末年始の営業日・時間は、予約ページのカレンダー/, d)
    assert.doesNotMatch(s.main, /営業時間内/, d)
  }
  assert.match(statusAt(jst('2027-01-06T12:00:00')).main, /営業時間内/)
})
