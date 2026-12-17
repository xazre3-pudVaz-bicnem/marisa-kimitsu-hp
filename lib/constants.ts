export const SITE_NAME = 'もみほぐし・MARISA'
/**
 * 公開の URL（canonical・og・sitemap.xml・robots.txt・構造化データの土台）。Vercel の Production の環境変数 NEXT_PUBLIC_SITE_URL
 * （2026-12-07 に https://www.momihogushi-marisa.jp を設定）。未設定のときも本番のドメインにする（プロジェクトにつないである
 * 本番のドメイン。momihogushi-marisa.jp は www へ 308）。もとの既定 marisa-kimitsu.com は名前が引けず、canonical が存在しないドメインを指していた
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'https://www.momihogushi-marisa.jp').replace(/\/+$/, '')

/*
 * ─── 店の事実（2026-12-16 に公式の予約ページ・ホットペッパービューティーの掲載で確かめた） ───────────────
 * ここを変えると、サイト全体（ヘッダー・フッター・スマホ下の予約バー・構造化データ・ブログの自動投稿の事実）が変わる。
 * 電話番号・住所・営業時間・駐車場は、AI の記事や自動の処理で書き換えない（README.md「店の事実の置き場所」）。
 *   - 電話番号：公式WEB予約（b-merit）の店舗欄と、ホットペッパービューティーの電話ページの両方に 080-4331-8281
 *     （もとの '0439-00-0000' は仮の番号で、予約ページの tel: リンクと構造化データに出ていた）
 *   - 郵便番号：日本郵便の郵便番号検索で「君津市杢師」＝ 299-1163（もとの '299-1100' は仮）
 *   - 緯度経度：国土地理院の住所検索で「千葉県君津市杢師三丁目２０番１０号」（もとの値は約 1.6km ずれていた）
 *   - バス停：ホットペッパービューティーのアクセス欄「杢師4丁目（日東交通）から徒歩約2分」。OpenStreetMap でも店から約 140m
 *   - 駐車場：ホットペッパービューティー「無料駐車場あり（店舗裏：4台駐車可能）」。外観の写真（_28）では店の前にも駐車枠がある
 *   - 定休日：ホットペッパービューティーの記載は「年末年始カレンダーに応じて」のみ（曜日の定休日は無し）
 *   - 支払い：ホットペッパービューティー「Visa/Mastercard/JCB/American Express/PayPay、現金」
 */
export const HPB_URL = 'https://beauty.hotpepper.jp/kr/slnH000777799/'
export const HPB_COUPON_URL = 'https://beauty.hotpepper.jp/kr/slnH000777799/coupon/'
export const HPB_REVIEW_URL = 'https://beauty.hotpepper.jp/kr/slnH000777799/review/'
export const HPB_STAFF_URL = 'https://beauty.hotpepper.jp/kr/slnH000777799/staff/'
/** 公式WEB予約（メニュー選択 → 日時・指名 → 情報入力。空き状況はこの画面の先で見られる。メニューを選んだ状態で開くリンクは無い） */
export const BMERIT_URL = 'https://g97mhk-google.b-merit.jp/h6cg93/web/reserve1/'
export const INSTAGRAM_URL = 'https://www.instagram.com/momihogushi_marisa/'
/**
 * LINE（2026-12 時点で公式の LINE は用意されていない。Vercel の環境変数にも無い）。
 * 用意できたら NEXT_PUBLIC_LINE_URL を入れて再デプロイすると、LINE のボタンが出る（無いときは出さない。ほかの予約先に置き換えない）
 */
export const LINE_URL = process.env.NEXT_PUBLIC_LINE_URL?.trim() ?? ''

/** 表示用の電話番号 */
export const PHONE = '080-4331-8281'
/** tel: リンク用 */
export const PHONE_TEL = 'tel:08043318281'
/** 構造化データ用（国番号つき） */
export const PHONE_INTL = '+81-80-4331-8281'

export const SHOP_INFO = {
  name: 'もみほぐし・MARISA 君津店',
  address: '千葉県君津市杢師3-20-10',
  postalCode: '299-1163',
  addressRegion: '千葉県',
  addressLocality: '君津市',
  streetAddress: '杢師3-20-10',
  lat: 35.320385,
  lng: 139.917282,
  hours: '10:00〜24:00（最終受付 23:00）',
  openTime: '10:00',
  closeTime: '24:00',
  lastOrder: '23:00',
  closedDays: '定休日なし（年末年始の営業日は予約ページのカレンダーでご確認ください）',
  phone: PHONE,
  beds: 3,
  parking: '無料駐車場あり（店舗前・店舗裏）',
  parkingDetail:
    '店舗前の駐車スペースのほか、店舗裏にも4台分の無料駐車場があります。満車のときや停め方がわからないときは、お電話でお知らせください。',
  bus: '日東交通バス「杢師4丁目」バス停から徒歩約2分',
  station: 'JR内房線 君津駅から車で約5分（約3km）',
  interchange: '館山自動車道 君津ICから車で約10分',
  landmark: '白い平屋の建物と、道路沿いの「もみほぐし marisa」の看板が目印です。',
  payment: ['現金', 'クレジットカード（Visa・Mastercard・JCB・American Express）', 'PayPay'],
  hpbUrl: HPB_URL,
  bmeritUrl: BMERIT_URL,
  lineUrl: LINE_URL,
  instagramUrl: INSTAGRAM_URL,
  googleMapUrl: 'https://www.google.com/maps/search/?api=1&query=%E5%8D%83%E8%91%89%E7%9C%8C%E5%90%9B%E6%B4%A5%E5%B8%82%E6%9D%A2%E5%B8%AB3-20-10',
  googleMapRouteUrl:
    'https://www.google.com/maps/dir/?api=1&destination=%E5%8D%83%E8%91%89%E7%9C%8C%E5%90%9B%E6%B4%A5%E5%B8%82%E6%9D%A2%E5%B8%AB3-20-10',
  googleMapEmbedUrl:
    'https://maps.google.com/maps?q=%E5%8D%83%E8%91%89%E7%9C%8C%E5%90%9B%E6%B4%A5%E5%B8%82%E6%9D%A2%E5%B8%AB3-20-10&hl=ja&z=16&ie=UTF8&iwloc=&output=embed',
} as const

/** 周辺からの距離の目安（OSRM の経路計算・2026-12-16。時間は道路状況で前後するので、ページでは幅を持たせて書く） */
export const DRIVE_FROM = {
  kimitsuStation: { label: '君津駅', km: 3.1, minutes: '約5分' },
  kimitsuIc: { label: '君津IC', km: null, minutes: '約10分' },
  kisarazuStation: { label: '木更津駅', km: 7.8, minutes: '15〜20分ほど' },
  aoboriStation: { label: '青堀駅（富津市）', km: 7.1, minutes: '15分ほど' },
  futtsuCityHall: { label: '富津市役所', km: 8.6, minutes: '15分ほど' },
  sodegauraStation: { label: '袖ケ浦駅', km: 15.7, minutes: '25分ほど' },
  onukiStation: { label: '大貫駅（富津市）', km: 17.1, minutes: '25分ほど' },
} as const

/**
 * 鍼灸・美容鍼（国家資格の はり師・きゅう師 を持つスタッフ「なお」が担当。2026-06 のオーナーの指示で追加したメニュー）。
 * 予約は公式WEB予約のみ（ホットペッパービューティーには載っていない）
 */
export const ACUPUNCTURE_SCHEDULE = [
  { day: '金曜日', time: '10:00〜22:00' },
  { day: '土曜日', time: '10:00〜14:00' },
  { day: 'その他の曜日', time: 'ご相談ください' },
] as const

/*
 * ナビゲーション。ヘッダーの子メニューは、サーバーで描いた HTML に入れておく（クローラーはマウスを乗せないので、
 * 乗せたときだけ描くと子メニューのリンクが見えなかった。2026-12-16 から CSS で開く）
 */
export const NAV_ITEMS = [
  { label: '初めての方へ', href: '/first' },
  {
    label: 'メニュー・料金',
    href: '/menu',
    children: [
      { label: 'メニュー・料金一覧', href: '/menu' },
      { label: 'もみほぐし', href: '/menu/body-care' },
      { label: 'ヘッドケア（ドライヘッドスパ）', href: '/menu/head' },
      { label: '足つぼ・リフレ', href: '/menu/foot' },
      { label: 'セットコース', href: '/menu/set' },
      { label: '鍼灸メニュー', href: '/menu/acupuncture' },
      { label: '美容鍼', href: '/menu/beauty-acupuncture' },
    ],
  },
  {
    label: '部位から選ぶ',
    href: '/symptom',
    children: [
      { label: '部位・場面から選ぶ（一覧）', href: '/symptom' },
      { label: '肩・首まわり', href: '/symptom/stiff-shoulder' },
      { label: '腰・背中まわり', href: '/symptom/lower-back' },
      { label: '目元・頭まわり', href: '/symptom/eye-fatigue' },
      { label: '脚・足裏', href: '/symptom/leg-fatigue' },
      { label: '全身をほぐしたい日', href: '/symptom/fatigue' },
      { label: 'デスクワークのあと', href: '/symptom/desk-work' },
      { label: '車の運転・通勤のあと', href: '/symptom/commute-fatigue' },
      { label: '運動・スポーツのあと', href: '/symptom/sports' },
    ],
  },
  {
    label: 'ご利用シーン',
    href: '/scene',
    children: [
      { label: 'ご利用シーン（一覧）', href: '/scene' },
      { label: '仕事帰りに', href: '/scene/after-work' },
      { label: '夜遅くに（最終受付23時）', href: '/scene/night' },
      { label: '当日予約したい', href: '/scene/same-day' },
      { label: '車で（無料駐車場）', href: '/scene/parking' },
      { label: 'ペア・ご夫婦・ご家族で', href: '/scene/pair' },
      { label: '男性の方・メンズ', href: '/scene/men' },
      { label: '女性の方', href: '/scene/ladies' },
      { label: '近隣エリアから', href: '/area' },
    ],
  },
  {
    label: 'お店について',
    href: '/salon',
    children: [
      { label: 'こだわり', href: '/concept' },
      { label: 'スタッフ', href: '/staff' },
      { label: '店内・設備', href: '/salon' },
      { label: 'アクセス・駐車場', href: '/access' },
      { label: 'ご予約の方法', href: '/reservation' },
    ],
  },
  { label: 'よくある質問', href: '/faq' },
  { label: 'ブログ', href: '/blog' },
] as const
