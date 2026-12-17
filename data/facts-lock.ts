/**
 * 店の大事な事実の控え（2026-12-16 に、公式WEB予約の画面・ホットペッパービューティーの掲載・オーナーの指示で確かめた値）。
 *
 * なぜあるか：料金・時間・営業時間・電話番号・住所・資格・予約先を、AI や自動の処理が確かめずに書き換えないため。
 * 実際に使う値（data/menu.ts・lib/constants.ts・data/staff.ts）がこの控えと違うと、
 * npm test・npm run check:facts・npm run build（Vercel のデプロイ）が止まる（lib/facts-check.ts）。
 *
 * 変えてよいのは、お店（オーナー）に確かめたときだけ。そのときは：
 *   1. 公式WEB予約・ホットペッパービューティーの掲載を開いて、新しい値を確かめる
 *   2. data/menu.ts（または lib/constants.ts・data/staff.ts）と、この控えの両方を同じ値に直す
 *   3. VERIFIED_AT と出どころ（SOURCES）を書き直す。data/menu.ts の MENU_VERIFIED_AT も同じ日にする
 * ブログの自動投稿は、この控えを変えられない（記事を書くだけ。料金表に無い金額の記事は公開しない）。
 */

export const FACTS_VERIFIED_AT = '2026-12-16'

export const FACTS_SOURCES = [
  '公式WEB予約（メニュー選択の画面）：料金・時間・予約できるメニュー',
  'ホットペッパービューティーの掲載（サロン・クーポン・スタッフ・電話のページ）：営業時間・電話番号・駐車場・支払い・ベッド数・スタッフの経験年数',
  'オーナーの指示（2026-06-22）：「なお」の資格（はり師・きゅう師）',
] as const

/** 店の基本の事実（lib/constants.ts の PHONE・SHOP_INFO） */
export const SHOP_LOCK = {
  name: 'もみほぐし・MARISA 君津店',
  phone: '080-4331-8281',
  phoneTel: 'tel:08043318281',
  phoneIntl: '+81-80-4331-8281',
  address: '千葉県君津市杢師3-20-10',
  postalCode: '299-1163',
  openTime: '10:00',
  closeTime: '24:00',
  lastOrder: '23:00',
  // 画面に出す営業時間・定休日・駐車場の文（2026-12-16 レビュー：もとは開店と最終受付が含まれるかだけを見ていて、閉店の時刻を変えても通った）
  hours: '10:00〜24:00（最終受付 23:00）',
  closedDays: '定休日なし（年末年始の営業日は予約ページのカレンダーでご確認ください）',
  parking: '無料駐車場あり（店舗前・店舗裏）',
  parkingDetail:
    '店舗前の駐車スペースのほか、店舗裏にも4台分の無料駐車場があります。満車のときや停め方がわからないときは、お電話でお知らせください。',
  beds: 3,
} as const

/** 鍼灸の担当日（lib/constants.ts の ACUPUNCTURE_SCHEDULE） */
export const ACUPUNCTURE_SCHEDULE_LOCK = [
  { day: '金曜日', time: '10:00〜22:00' },
  { day: '土曜日', time: '10:00〜14:00' },
  { day: 'その他の曜日', time: 'ご相談ください' },
] as const

/** 指名料（data/menu.ts の NOMINATION_FEE） */
export const NOMINATION_FEE_LOCK = 500

type CourseLock = { minutes: number; price: number; channels: readonly ('official' | 'hpb')[] }

/** コースごとの時間（サービスの時間を含む合計）・税込の料金・予約できる先（data/menu.ts の COURSES） */
export const COURSES_LOCK: Record<string, CourseLock> = {
  'body-45': { minutes: 45, price: 3900, channels: ['official', 'hpb'] },
  'body-70': { minutes: 70, price: 4500, channels: ['official', 'hpb'] }, // もみほぐし 60分＋10分サービス（計70分）
  'body-100': { minutes: 100, price: 6400, channels: ['official', 'hpb'] }, // もみほぐし 90分＋10分サービス（計100分）
  'body-120': { minutes: 120, price: 8400, channels: ['official', 'hpb'] },
  'headset-60': { minutes: 60, price: 5400, channels: ['official', 'hpb'] },
  'headset-90': { minutes: 90, price: 6700, channels: ['official', 'hpb'] },
  'headset-120': { minutes: 120, price: 8700, channels: ['official', 'hpb'] },
  'footset-60': { minutes: 60, price: 5500, channels: ['official', 'hpb'] },
  'footset-90': { minutes: 90, price: 6900, channels: ['official', 'hpb'] },
  'footset-120': { minutes: 120, price: 8900, channels: ['official', 'hpb'] },
  'head-15': { minutes: 15, price: 2000, channels: ['official', 'hpb'] },
  'head-30': { minutes: 30, price: 3000, channels: ['official', 'hpb'] },
  'foot-30': { minutes: 30, price: 3800, channels: ['official', 'hpb'] },
  'foot-60': { minutes: 60, price: 5500, channels: ['official', 'hpb'] },
  // 鍼灸・美容鍼は公式WEB予約・電話だけ（ホットペッパービューティーでは予約できない）
  'acu-30': { minutes: 30, price: 4500, channels: ['official'] },
  'acu-45': { minutes: 45, price: 5400, channels: ['official'] },
  'acu-70': { minutes: 70, price: 6000, channels: ['official'] },
  'acu-option': { minutes: 0, price: 1500, channels: ['official'] },
  beauty: { minutes: 0, price: 3500, channels: ['official'] },
  'ear-15': { minutes: 15, price: 1500, channels: ['official', 'hpb'] },
}

/**
 * 在籍のスタッフと経験年数（data/staff.ts の name・years。null は経験年数を書かない人）。
 * 経験年数はホットペッパービューティーのスタッフ紹介で確かめたものだけ（2026-12-16）。人を足す・消すときも、お店に確かめてからここを直す
 */
export const STAFF_LOCK: Record<string, string | null> = {
  オーナー: null,
  なお: '歴8年',
  ゆい: '歴5年',
  めい: null,
  ながさわ: '歴3年',
}

/** 国家資格を持つスタッフ（data/staff.ts の credential）。資格はここに無い人に付けない */
export const LICENSED_LOCK: Record<string, string> = {
  なお: 'はり師・きゅう師（国家資格）',
}
