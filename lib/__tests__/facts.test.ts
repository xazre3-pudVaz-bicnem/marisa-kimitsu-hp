// 店の大事な事実（料金・時間・営業時間・電話番号・資格・予約先）の試験（2026-12-16）。実行：npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { factsDrift } from '../facts-check'
import { COURSES, MENU_VERIFIED_AT, SIGNATURE_COURSE_ID, courseById } from '../../data/menu'
import { STAFF } from '../../data/staff'
import { FACTS_VERIFIED_AT } from '../../data/facts-lock'
import { SHOP_INFO } from '../constants'

test('店の事実が、確かめた控え（data/facts-lock.ts）と同じ', () => {
  assert.deepEqual(factsDrift(), [])
  assert.equal(MENU_VERIFIED_AT, FACTS_VERIFIED_AT, 'data/menu.ts の MENU_VERIFIED_AT と控えの日付をそろえる')
})

test('料金を控えと違う値にすると止まる', () => {
  const c = COURSES.find((x) => x.id === 'body-70')!
  const was = c.price
  c.price = was + 300
  try {
    assert.match(factsDrift().join('\n'), new RegExp(`料金が控えと違います：控え ${was} 円 → いま ${was + 300} 円`))
  } finally {
    c.price = was
  }
  assert.deepEqual(factsDrift(), [])
})

test('画面に出す営業時間・駐車場の文や、スタッフの経験年数を変えると止まる（2026-12-16 レビュー）', () => {
  const info = SHOP_INFO as unknown as Record<string, unknown>
  for (const [key, value] of [['hours', '10:00〜22:00（最終受付 23:00）'], ['parking', '駐車場なし'], ['closedDays', '年中無休']] as const) {
    const was = info[key]
    info[key] = value
    try {
      assert.match(factsDrift().join('\n'), new RegExp(`店の情報「${key}」が控えと違います`), key)
    } finally {
      info[key] = was
    }
  }
  const s = STAFF.find((x) => x.years)!
  const was = s.years
  s.years = '歴20年'
  try {
    assert.match(factsDrift().join('\n'), new RegExp(`スタッフ「${s.name}」の経験年数が控えと違います`))
  } finally {
    s.years = was
  }
  assert.deepEqual(factsDrift(), [])
})

test('控えに無い資格をスタッフに付けると止まる', () => {
  const s = STAFF.find((x) => !x.credential)!
  s.credential = 'あん摩マッサージ指圧師（国家資格）'
  try {
    assert.match(factsDrift().join('\n'), new RegExp(`スタッフ「${s.name}」の資格`))
  } finally {
    delete s.credential
  }
  assert.deepEqual(factsDrift(), [])
})

test('メニュー：id が重ならない・看板のコースは計70分・バッジはオーナーの指定どおり', () => {
  const ids = COURSES.map((c) => c.id)
  assert.equal(new Set(ids).size, ids.length)
  const sig = courseById(SIGNATURE_COURSE_ID)
  assert.equal(sig?.minutes, 70)
  // 2026-07-06 のオーナーの指示：人気 → もみほぐし90分（計100分）、おすすめ → ヘッドセット90分
  assert.deepEqual(COURSES.filter((c) => c.badge === '人気').map((c) => c.id), ['body-100'])
  assert.deepEqual(COURSES.filter((c) => c.badge === 'おすすめ').map((c) => c.id), ['headset-90'])
  // 鍼灸・美容鍼はホットペッパービューティーで予約できない
  for (const c of COURSES.filter((x) => x.category === 'acupuncture' || x.category === 'beauty')) assert.deepEqual(c.channels, ['official'], c.id)
})
