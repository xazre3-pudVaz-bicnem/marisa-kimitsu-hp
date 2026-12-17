/**
 * 店の大事な事実が、確かめた控え（data/facts-lock.ts）と同じかを見る。違えば止める（exit 1）。
 * npm run check:facts で動く。npm run build（Vercel のデプロイ）の前にも動く（package.json の build）。
 */
import { factsDrift } from '../lib/facts-check'
import { FACTS_VERIFIED_AT } from '../data/facts-lock'

const drift = factsDrift()
if (drift.length) {
  console.error('店の大事な事実が、確かめた控え（data/facts-lock.ts）と違います：')
  for (const d of drift) console.error(`  - ${d}`)
  console.error(
    [
      '',
      'お店（オーナー）に確かめた変更なら、data/facts-lock.ts も同じ値に直し、FACTS_VERIFIED_AT と出どころを書き直してください。',
      '確かめていない変更なら、data/menu.ts・lib/constants.ts・data/staff.ts を控えの値に戻してください。',
    ].join('\n'),
  )
  process.exit(1)
}
console.log(`店の事実：控え（${FACTS_VERIFIED_AT} に確認）と同じです`)
