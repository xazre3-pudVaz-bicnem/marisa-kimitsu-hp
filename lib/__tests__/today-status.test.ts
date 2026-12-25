// 「今日は何時まで受け付けているか」の表示の試験（2026-12-16）。実行：npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { statusAt } from '../../components/ui/TodayStatus'
import { YEAR_END_NOTICE, isYearEndNoticeVisible } from '../../data/year-end-notice'

// 日本時間の日時 → Date
const jst = (s: string) => new Date(`${s}+09:00`)

test('最終受付は分まで比べる：23:00 ちょうどは受付中、23:01 は終了', () => {
  assert.match(statusAt(jst('2026-12-17T09:59:00')).main, /10:00 から営業します/)
  assert.match(statusAt(jst('2026-12-17T10:00:00')).main, /営業時間内/)
  assert.match(statusAt(jst('2026-12-17T23:00:00')).main, /営業時間内/)
  assert.match(statusAt(jst('2026-12-17T23:01:00')).main, /受付は終了/)
})

test('年末年始 2026〜2027：お店に確かめた日程（12/31 まで営業・1/1 休業・1/2 から通常）を出す', () => {
  for (const d of ['2026-12-26T00:00:00', '2026-12-31T23:30:00']) {
    const s = statusAt(jst(d))
    assert.match(s.main, /12月31日（木）まで営業、1月1日（金）のみ休業/, d)
    assert.doesNotMatch(s.main, /営業時間内/, d)
  }
  assert.match(statusAt(jst('2026-12-25T15:00:00')).main, /営業時間内/)
  assert.match(statusAt(jst('2027-01-01T12:00:00')).main, /休業/)
  assert.match(statusAt(jst('2027-01-02T09:00:00')).main, /10:00 から営業します/)
  assert.match(statusAt(jst('2027-01-02T12:00:00')).main, /営業時間内/)
  assert.match(statusAt(jst('2027-01-06T12:00:00')).main, /営業時間内/)
})

test('日程を確かめていない年の年末年始（12/26〜1/5）は、予約ページのカレンダーを案内する', () => {
  for (const d of ['2027-12-26T15:00:00', '2027-12-31T12:00:00', '2028-01-01T12:00:00', '2028-01-05T20:00:00']) {
    const s = statusAt(jst(d))
    assert.match(s.main, /年末年始の営業日・時間は、予約ページのカレンダー/, d)
    assert.doesNotMatch(s.main, /営業時間内/, d)
  }
})

test('お知らせは 1/2 いっぱいまで出て、1/3 に消える（日本時間）。曜日は日付と合っている', () => {
  assert.equal(isYearEndNoticeVisible(jst('2026-12-25T17:00:00')), true)
  assert.equal(isYearEndNoticeVisible(jst('2027-01-02T23:59:00')), true)
  assert.equal(isYearEndNoticeVisible(jst('2027-01-03T00:00:00')), false)
  const n = YEAR_END_NOTICE
  ;[n.lastOpenDate, n.closedDate, n.reopenDate].forEach((date, i) => {
    const [, m, d] = date.split('-').map(Number)
    const w = '日月火水木金土'[new Date(`${date}T00:00:00Z`).getUTCDay()]
    assert.ok(n.schedule[i].startsWith(`${m}月${d}日（${w}）`), n.schedule[i])
  })
})
