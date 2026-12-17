// 計測（GA4）のボタンの振り分けの試験（2026-12-16）。実行：npm test（リポジトリのいちばん上で）
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { classifyHref } from '../analytics'
import { BMERIT_URL, HPB_COUPON_URL, HPB_URL, PHONE } from '../constants'

test('予約・電話・地図・Instagram のリンクを、決まったイベントに振り分ける', () => {
  assert.deepEqual(classifyHref(BMERIT_URL), { name: 'booking_click', params: { channel: 'official' } })
  assert.deepEqual(classifyHref(HPB_COUPON_URL), { name: 'booking_click', params: { channel: 'hotpepper', hpb_page: 'coupon' } })
  assert.deepEqual(classifyHref(`tel:${PHONE}`), { name: 'phone_click', params: {} })
  assert.equal(classifyHref('https://www.google.com/maps/dir/?api=1&destination=x')?.name, 'map_click')
  assert.equal(classifyHref('https://www.instagram.com/example/')?.name, 'social_click')
  assert.equal(classifyHref('https://lin.ee/abc')?.name, 'line_click')
})

test('サイトの中のリンクや、ほかのサイトは送らない', () => {
  for (const href of ['/menu', '/reservation#online', '#finder', 'https://example.com/', 'mailto:a@example.com', '']) {
    assert.equal(classifyHref(href), null, href)
  }
})

test('送る中身は、リンクの種類だけ（電話番号・URL の問い合わせ部分などの個人につながる値を入れない）', () => {
  const allowed = new Set(['channel', 'hpb_page', 'map_action', 'network'])
  for (const href of [BMERIT_URL, HPB_URL, HPB_COUPON_URL, `tel:${PHONE}`, 'https://www.google.com/maps/place/x']) {
    const hit = classifyHref(href)
    assert.ok(hit, href)
    for (const [k, v] of Object.entries(hit.params)) {
      assert.ok(allowed.has(k), `送らない項目：${k}`)
      assert.ok(!/\d{3,}/.test(v), `数字の並びを送らない：${k}=${v}`)
    }
  }
})
