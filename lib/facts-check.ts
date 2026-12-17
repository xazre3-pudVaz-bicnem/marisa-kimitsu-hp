/**
 * 店の大事な事実（料金・時間・営業時間・電話番号・住所・資格・予約先）が、確かめた控え（data/facts-lock.ts）と同じかを見る。
 * 違うところを日本語の文で返す（空なら同じ）。
 * 使う所：lib/__tests__/facts.test.ts（npm test）・scripts/check-facts.ts（npm run check:facts・npm run build の前）
 */
import { ACUPUNCTURE_SCHEDULE, PHONE, PHONE_INTL, PHONE_TEL, SHOP_INFO } from './constants'
import { COURSES, NOMINATION_FEE } from '../data/menu'
import { STAFF } from '../data/staff'
import {
  ACUPUNCTURE_SCHEDULE_LOCK,
  COURSES_LOCK,
  LICENSED_LOCK,
  NOMINATION_FEE_LOCK,
  SHOP_LOCK,
  STAFF_LOCK,
} from '../data/facts-lock'

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

export function factsDrift(): string[] {
  const out: string[] = []
  const shop = {
    name: SHOP_INFO.name,
    phone: PHONE,
    phoneTel: PHONE_TEL,
    phoneIntl: PHONE_INTL,
    address: SHOP_INFO.address,
    postalCode: SHOP_INFO.postalCode,
    openTime: SHOP_INFO.openTime,
    closeTime: SHOP_INFO.closeTime,
    lastOrder: SHOP_INFO.lastOrder,
    hours: SHOP_INFO.hours,
    closedDays: SHOP_INFO.closedDays,
    parking: SHOP_INFO.parking,
    parkingDetail: SHOP_INFO.parkingDetail,
    beds: SHOP_INFO.beds,
  }
  for (const [k, v] of Object.entries(SHOP_LOCK)) {
    const now = shop[k as keyof typeof shop]
    if (now !== v) out.push(`店の情報「${k}」が控えと違います：控え ${v} → いま ${now}`)
  }
  if (SHOP_INFO.phone !== PHONE) out.push(`SHOP_INFO.phone（${SHOP_INFO.phone}）が PHONE（${PHONE}）と違います`)
  // 営業時間の表示の文は、開店・閉店・最終受付の時刻と食い違わない（控えの文と同じかは上で見ている）
  for (const [label, t] of [['開店', SHOP_LOCK.openTime], ['閉店', SHOP_LOCK.closeTime], ['最終受付', SHOP_LOCK.lastOrder]] as const) {
    if (!SHOP_LOCK.hours.includes(t)) out.push(`控えの営業時間の文「${SHOP_LOCK.hours}」に、控えの${label} ${t} がありません（控えを直すときは両方を）`)
  }

  if (!same(ACUPUNCTURE_SCHEDULE, ACUPUNCTURE_SCHEDULE_LOCK)) {
    out.push(`鍼灸の担当日が控えと違います：控え ${JSON.stringify(ACUPUNCTURE_SCHEDULE_LOCK)} → いま ${JSON.stringify(ACUPUNCTURE_SCHEDULE)}`)
  }
  if (NOMINATION_FEE !== NOMINATION_FEE_LOCK) out.push(`指名料が控えと違います：控え ${NOMINATION_FEE_LOCK} → いま ${NOMINATION_FEE}`)

  const ids = new Set(COURSES.map((c) => c.id))
  for (const id of Object.keys(COURSES_LOCK)) if (!ids.has(id)) out.push(`コース「${id}」が data/menu.ts にありません（控えにはあります）`)
  for (const c of COURSES) {
    const lock = COURSES_LOCK[c.id]
    if (!lock) {
      out.push(`コース「${c.id}（${c.name}）」が控えにありません（新しいコースは、お店に確かめてから控えにも足す）`)
      continue
    }
    if (c.price !== lock.price) out.push(`「${c.name}」の料金が控えと違います：控え ${lock.price} 円 → いま ${c.price} 円`)
    if (c.minutes !== lock.minutes) out.push(`「${c.name}」の時間が控えと違います：控え ${lock.minutes} 分 → いま ${c.minutes} 分`)
    if (!same([...c.channels].sort(), [...lock.channels].sort())) {
      out.push(`「${c.name}」の予約できる先が控えと違います：控え ${lock.channels.join('・')} → いま ${c.channels.join('・')}`)
    }
  }

  const staffNow: Record<string, string | null> = {}
  for (const s of STAFF) staffNow[s.name] = s.years ?? null
  for (const [name, years] of Object.entries(staffNow)) {
    if (!(name in STAFF_LOCK)) out.push(`スタッフ「${name}」が控えにいません（人を足すときは、お店に確かめてから控えにも足す）`)
    else if (STAFF_LOCK[name] !== years) out.push(`スタッフ「${name}」の経験年数が控えと違います：控え ${STAFF_LOCK[name] ?? 'なし'} → いま ${years ?? 'なし'}`)
  }
  for (const name of Object.keys(STAFF_LOCK)) if (!(name in staffNow)) out.push(`控えにあるスタッフ「${name}」が data/staff.ts にいません`)

  const licensedNow: Record<string, string> = {}
  for (const s of STAFF) if (s.credential) licensedNow[s.name] = s.credential
  for (const [name, credential] of Object.entries(licensedNow)) {
    if (LICENSED_LOCK[name] !== credential) out.push(`スタッフ「${name}」の資格「${credential}」が控えにありません（控え：${LICENSED_LOCK[name] ?? 'なし'}）`)
  }
  for (const [name, credential] of Object.entries(LICENSED_LOCK)) {
    if (!licensedNow[name]) out.push(`控えにある資格のスタッフ「${name}（${credential}）」が data/staff.ts にいません`)
  }
  return out
}
