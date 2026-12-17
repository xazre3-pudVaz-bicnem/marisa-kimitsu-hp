/**
 * メニュー・料金の置き場所（サイトの料金はすべてここから出す。ページに料金を直書きしない）。
 *
 * 出どころ：公式WEB予約（https://g97mhk-google.b-merit.jp/h6cg93/web/reserve1/ のメニュー選択の画面）と
 * ホットペッパービューティーのクーポン・メニュー（https://beauty.hotpepper.jp/kr/slnH000777799/coupon/）。2026-12-16 に確かめた。
 * - 料金は税込（両方の掲載どおり）
 * - slotMinutes は予約システムの「所要時間の目安」（お着替え・カウンセリングを含む枠。予約の画面に出る分数）
 * - 通常料金と割引後の料金（二重価格）はサイトに出さない：予約の画面には「4,800円→4,500円」などの表記があるが、
 *   ホットペッパービューティーのメニュー欄では 60分 ¥4,500 になっていて、通常の料金がどちらか確かめられないため
 * - 料金を変えるときは、公式の予約ページを開いて確かめてから、ここだけを直す（AI の記事や自動の処理では変えない）
 */

export const MENU_VERIFIED_AT = '2026-12-16'

export type BookingChannel = 'official' | 'hpb'

export type CourseCategory = 'body' | 'headset' | 'footset' | 'head' | 'foot' | 'acupuncture' | 'beauty' | 'other'

export type Course = {
  id: string
  category: CourseCategory
  /** 表示名 */
  name: string
  /** 施術の時間（サービスの時間を含む合計） */
  minutes: number
  /** 内訳（例：もみほぐし45分＋ヘッドケア15分） */
  breakdown?: string
  /** 予約システムの所要時間の目安（お着替え・カウンセリングを含む） */
  slotMinutes: number
  /** 税込の料金（円） */
  price: number
  /** この料金になる条件・注意（無ければ誰でもこの料金） */
  condition?: string
  /** 予約できる先 */
  channels: BookingChannel[]
  /** オーナーの指定のバッジ（2026-07-06：人気→もみほぐし90分、おすすめ→ヘッドセット90分） */
  badge?: '人気' | 'おすすめ'
  /** 公式WEB予約での呼び名（予約の画面の【ご予約特典】） */
  perk?: 'ご予約特典'
  /** ひとことの説明（効果をうたわない） */
  summary: string
  /** 詳しいページ */
  href: string
}

export const COURSES: Course[] = [
  // ── もみほぐし ──
  {
    id: 'body-45',
    category: 'body',
    name: 'もみほぐし 45分',
    minutes: 45,
    slotMinutes: 60,
    price: 3900,
    channels: ['official', 'hpb'],
    summary: '首・肩・背中・腰を中心に、つらい部位を集中してほぐす短めのコース。',
    href: '/menu/body-care',
  },
  {
    id: 'body-70',
    category: 'body',
    name: 'もみほぐし 60分＋10分サービス（計70分）',
    minutes: 70,
    breakdown: 'ほぐし60分＋お好きな部位10分',
    slotMinutes: 90,
    price: 4500,
    condition:
      '公式WEB予約の「ご予約特典」コース。ホットペッパービューティーでは、新規の方向けクーポンなど対象のクーポンでご予約ください（条件はクーポンごとに異なります）。',
    channels: ['official', 'hpb'],
    perk: 'ご予約特典',
    summary: '全身をひととおりほぐしたうえで、気になる部位に10分を足せる定番のコース。',
    href: '/menu/body-care',
  },
  {
    id: 'body-100',
    category: 'body',
    name: 'もみほぐし 90分＋10分サービス（計100分）',
    minutes: 100,
    breakdown: 'ほぐし90分＋お好きな部位10分',
    slotMinutes: 120,
    price: 6400,
    condition:
      '公式WEB予約の「ご予約特典」コース。ホットペッパービューティーでは、新規の方向けクーポンなど対象のクーポンでご予約ください（条件はクーポンごとに異なります）。',
    channels: ['official', 'hpb'],
    perk: 'ご予約特典',
    badge: '人気',
    summary: '全身を時間をかけてほぐし、さらに気になる部位に10分。しっかりほぐしたい日に。',
    href: '/menu/body-care',
  },
  {
    id: 'body-120',
    category: 'body',
    name: 'もみほぐし 120分',
    minutes: 120,
    slotMinutes: 150,
    price: 8400,
    channels: ['official', 'hpb'],
    summary: '全身をたっぷり時間をかけてほぐすロングコース。',
    href: '/menu/body-care',
  },
  // ── ヘッドセット（もみほぐし＋ヘッドケア） ──
  {
    id: 'headset-60',
    category: 'headset',
    name: 'ヘッドセット 60分',
    minutes: 60,
    breakdown: 'もみほぐし45分＋ヘッドケア15分',
    slotMinutes: 90,
    price: 5400,
    channels: ['official', 'hpb'],
    summary: '肩・首・背中のもみほぐしに、頭のケアを15分。',
    href: '/menu/set',
  },
  {
    id: 'headset-90',
    category: 'headset',
    name: 'ヘッドセット 90分',
    minutes: 90,
    breakdown: 'もみほぐし75分＋ヘッドケア15分',
    slotMinutes: 120,
    price: 6700,
    channels: ['official', 'hpb'],
    badge: 'おすすめ',
    summary: '全身のもみほぐしと頭のケアを、ゆとりのある時間で。',
    href: '/menu/set',
  },
  {
    id: 'headset-120',
    category: 'headset',
    name: 'ヘッドセット 120分',
    minutes: 120,
    breakdown: 'もみほぐし105分＋ヘッドケア15分',
    slotMinutes: 150,
    price: 8700,
    channels: ['official', 'hpb'],
    summary: '全身をじっくりほぐしてから頭のケアへ。休日にゆっくり過ごしたい方に。',
    href: '/menu/set',
  },
  // ── 足つぼセット（もみほぐし＋足つぼ） ──
  {
    id: 'footset-60',
    category: 'footset',
    name: '足つぼセット 60分',
    minutes: 60,
    breakdown: 'もみほぐし30分＋足つぼ30分',
    slotMinutes: 90,
    price: 5500,
    channels: ['official', 'hpb'],
    summary: '上半身のもみほぐしと足裏のケアを半分ずつ。',
    href: '/menu/set',
  },
  {
    id: 'footset-90',
    category: 'footset',
    name: '足つぼセット 90分',
    minutes: 90,
    breakdown: 'もみほぐし60分＋足つぼ30分',
    slotMinutes: 120,
    price: 6900,
    channels: ['official', 'hpb'],
    summary: '全身のもみほぐしに、足裏のケアを30分。立ち仕事や歩いた日に。',
    href: '/menu/set',
  },
  {
    id: 'footset-120',
    category: 'footset',
    name: '足つぼセット 120分',
    minutes: 120,
    breakdown: 'もみほぐし90分＋足つぼ30分',
    slotMinutes: 150,
    price: 8900,
    channels: ['official', 'hpb'],
    summary: '全身を時間をかけてほぐし、足裏のケアまで。',
    href: '/menu/set',
  },
  // ── ヘッドケア（ドライヘッドスパ・単体） ──
  {
    id: 'head-15',
    category: 'head',
    name: 'ヘッドケア 15分',
    minutes: 15,
    slotMinutes: 30,
    price: 2000,
    channels: ['official', 'hpb'],
    summary: '髪を濡らさないドライの頭のケア。短い時間で気分を切り替えたいときに。',
    href: '/menu/head',
  },
  {
    id: 'head-30',
    category: 'head',
    name: 'ヘッドケア 30分',
    minutes: 30,
    slotMinutes: 45,
    price: 3000,
    channels: ['official', 'hpb'],
    summary: '頭皮・側頭部・首の付け根まで、ドライで丁寧に。',
    href: '/menu/head',
  },
  // ── 足つぼ（単体） ──
  {
    id: 'foot-30',
    category: 'foot',
    name: '足つぼ 30分',
    minutes: 30,
    slotMinutes: 60,
    price: 3800,
    channels: ['official', 'hpb'],
    summary: '足裏を中心にしたリフレクソロジー。',
    href: '/menu/foot',
  },
  {
    id: 'foot-60',
    category: 'foot',
    name: '足つぼ 60分',
    minutes: 60,
    slotMinutes: 90,
    price: 5500,
    channels: ['official', 'hpb'],
    summary: '足裏からふくらはぎまで、時間をかけてほぐします。',
    href: '/menu/foot',
  },
  // ── 鍼灸（はり師・きゅう師の資格を持つスタッフが担当。公式WEB予約のみ） ──
  {
    id: 'acu-30',
    category: 'acupuncture',
    name: 'もみほぐし30分＋鍼1部位',
    minutes: 30,
    slotMinutes: 60,
    price: 4500,
    channels: ['official'],
    summary: 'もみほぐしに、気になる1部位への鍼を組み合わせます。',
    href: '/menu/acupuncture',
  },
  {
    id: 'acu-45',
    category: 'acupuncture',
    name: 'もみほぐし45分＋鍼1部位',
    minutes: 45,
    slotMinutes: 75,
    price: 5400,
    channels: ['official'],
    summary: 'もみほぐしの時間を長めにとり、1部位に鍼を組み合わせます。',
    href: '/menu/acupuncture',
  },
  {
    id: 'acu-70',
    category: 'acupuncture',
    name: 'もみほぐし70分＋鍼1部位',
    minutes: 70,
    slotMinutes: 100,
    price: 6000,
    channels: ['official'],
    summary: '全身のもみほぐしに、1部位の鍼を組み合わせます。',
    href: '/menu/acupuncture',
  },
  {
    id: 'acu-option',
    category: 'acupuncture',
    name: '鍼1部位オプション',
    minutes: 0,
    slotMinutes: 30,
    price: 1500,
    condition: 'ほかのコースに追加するオプションです。',
    channels: ['official'],
    summary: 'ほかのコースに、1部位の鍼を追加できます。',
    href: '/menu/acupuncture',
  },
  // ── 美容鍼（はり師・きゅう師の資格を持つスタッフが担当。公式WEB予約のみ） ──
  {
    id: 'beauty',
    category: 'beauty',
    name: '美顔鍼（美容目的）',
    minutes: 0,
    slotMinutes: 30,
    price: 3500,
    channels: ['official'],
    summary: 'お顔まわりに細い鍼を用いる、美容を目的としたメニューです。',
    href: '/menu/beauty-acupuncture',
  },
  // ── その他 ──
  {
    id: 'ear-15',
    category: 'other',
    name: '耳つぼ 15分（体験）',
    minutes: 15,
    slotMinutes: 20,
    price: 1500,
    channels: ['official', 'hpb'],
    summary: '耳のつぼを使うメニューです。',
    href: '/menu',
  },
]

/** 指名料（ホットペッパービューティーのメニュー欄・2026-12-16） */
export const NOMINATION_FEE = 500

export const CATEGORY_LABELS: Record<CourseCategory, string> = {
  body: 'もみほぐし',
  headset: 'ヘッドセット（もみほぐし＋ヘッドケア）',
  footset: '足つぼセット（もみほぐし＋足つぼ）',
  head: 'ヘッドケア（ドライヘッドスパ）',
  foot: '足つぼ・リフレクソロジー',
  acupuncture: '鍼灸メニュー',
  beauty: '美容鍼',
  other: 'その他',
}

export const coursesBy = (category: CourseCategory) => COURSES.filter((c) => c.category === category)

export function courseById(id: string): Course {
  const c = COURSES.find((x) => x.id === id)
  if (!c) throw new Error(`[menu] コースがありません: ${id}`)
  return c
}

export const yen = (n: number) => `¥${n.toLocaleString('ja-JP')}`

/** 「計70分」などの時間の表記（0 分のものは時間を出さない） */
export const minutesLabel = (c: Course) => (c.minutes > 0 ? `${c.minutes}分` : '')

/** 主なコースの最安・最高（もみほぐし・セット・単体。鍼のオプション・耳つぼは除く） */
export const MAIN_PRICE_RANGE = (() => {
  const main = COURSES.filter((c) => ['body', 'headset', 'footset', 'head', 'foot'].includes(c.category))
  return { min: Math.min(...main.map((c) => c.price)), max: Math.max(...main.map((c) => c.price)) }
})()

/** トップ・料金ページで最初に見せる「はじめての方の定番」 */
export const SIGNATURE_COURSE_ID = 'body-70'
