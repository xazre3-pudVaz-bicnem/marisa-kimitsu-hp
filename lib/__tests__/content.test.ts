// 文章の決まりの試験（2026-12-16）。実行：npm test（リポジトリのいちばん上で）
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { checkText, errorsOf, stripCodeComments, unknownPrices, wrongHours } from '../content-guard'
import { scanSite } from '../content-scan'

test('サイトの文章に、決まりに合わない言葉（error）と料金表に無い金額と、店の事実と違う営業時間が無い', () => {
  const { rows, priceRows, hourRows } = scanSite(process.cwd())
  const errors = rows.filter((r) => r.hit.severity === 'error').map((r) => `${r.file}:${r.line} [${r.hit.rule}]「${r.hit.match}」 … ${r.hit.context}`)
  assert.deepEqual(errors, [], 'npm run check:content で場所と言い換えを確かめる')
  assert.deepEqual(priceRows.map((r) => `${r.file}:${r.line} ${r.text}`), [], '料金は data/menu.ts から出す')
  assert.deepEqual(hourRows.map((r) => `${r.file}:${r.line} ${r.text}`), [], '営業時間は lib/constants.ts の SHOP_INFO から出す（直書きなら同じ値に）')
})

test('営業時間の検査：店の事実（10:00〜24:00・最終受付 23:00）と違う書き方だけを止める', () => {
  for (const t of ['夜0時まで営業', '最終受付23時', '最終受付は 23:00 です', '営業 10:00〜24:00（最終受付 23:00）', '10時〜0時営業', '夜23時まで受付', '22時までに寝る', '21:00〜21:30 に始める']) {
    assert.deepEqual(wrongHours(t), [], t)
  }
  for (const t of ['夜22時まで営業', '最終受付22時', '営業時間は 9:00〜21:00', '10時〜23時営業', '22時まで受付']) {
    assert.ok(wrongHours(t).length > 0, t)
  }
})

test('営業時間の検査：「22:00まで」「10時から22時まで」「夜10時」などの書き方も読む（2026-12-16 レビュー）', () => {
  for (const t of [
    '22:00まで営業しています',
    '営業時間は10時から22時まで',
    '10:00〜22:00まで営業',
    '営業時間は、9:00〜24:00です',
    '受付は22時まで',
    '最終受付は夜10時',
    '最終受付は23時半',
    '11時から営業しています',
    '23時閉店',
    '受付時間は10:00〜22:00',
  ]) {
    assert.ok(wrongHours(t).length > 0, t)
  }
  for (const t of [
    '夜12時まで営業',
    '夜0時まで営業しています',
    '深夜0時まで営業',
    '24時閉店',
    '10時から営業しています',
    '受付時間は10:00〜23:00',
    '最終受付の23時に始めると',
    '受付は24時間',
    '9時〜18時の営業の仕事',
    '22時までに受付を済ませる',
    '閉店後の22時',
  ]) {
    assert.deepEqual(wrongHours(t), [], t)
  }
})

test('金額の検査：料金表に無い金額を、「1万円」「5千円」「100,000円」や 1,000 円より小さい金額でも止める', () => {
  const yen = (t: string) => unknownPrices(t.normalize('NFKC')).map((p) => p.yen)
  assert.deepEqual(yen('指名料300円'), [300])
  assert.deepEqual(yen('1万円'), [10000])
  assert.deepEqual(yen('5千円'), [5000])
  assert.deepEqual(yen('100,000円'), [100000])
  for (const t of ['指名料500円', '¥4,500', '100円ショップ', '500円玉', '1万円札', '5,000円以内', '¥7,000まで', '0円']) assert.deepEqual(yen(t), [], t)
})

test('決まりの検査：害のない言い方は止めない（2026-12-16 レビュー）', () => {
  for (const t of ['残り10分になったら', 'という声かけで十分です', '「弱めで」という声をかけてください', 'ゆっくり呼吸を整えてから']) {
    assert.deepEqual(errorsOf(checkText(t)), [], t)
  }
  for (const t of ['残り3名', 'という声が多く', '呼吸が整う']) assert.ok(errorsOf(checkText(t)).length > 0, t)
})

test('決まりの検査：だめな言い方を止める', () => {
  for (const t of [
    '君津のマッサージ店',
    '肩こりの方におすすめ',
    '疲労回復の効果',
    'デトックスで血行を良くする',
    '地域No.1',
    'お客様の声',
    '年中無休',
    '残り1枠',
    '腰痛が改善',
    '体を整える時間',
    '施術で疲れが取れる',
  ]) {
    assert.ok(errorsOf(checkText(t)).length > 0, t)
  }
})

test('決まりの検査：言い換えた文は通す', () => {
  for (const t of [
    'もみほぐし 計70分（60分＋10分サービス）',
    '肩・首まわりを、ゆっくりほぐします',
    'もみほぐしと「あん摩マッサージ指圧」は違うのですか？',
    '効果をお約束するものではありません',
    '仕事帰りに寄れる、夜0時まで（最終受付23時）のお店',
    '当日のご予約もできます',
    '体の不調が続くときは、医療機関にご相談ください',
  ]) {
    assert.deepEqual(errorsOf(checkText(t)).map((h) => h.match), [], t)
  }
})

test('注釈は検査しない・注釈を外しても行番号はずれない・文字列の中の // は残す', () => {
  const src = "/*\n * マッサージ\n */\nconst a = 'https://example.com' // 肩こり\nconst b = 'ほぐす'"
  const out = stripCodeComments(src)
  assert.deepEqual(errorsOf(checkText(out)), [])
  assert.equal(out.split('\n').length, src.split('\n').length)
  assert.ok(out.includes('https://example.com'))
})
