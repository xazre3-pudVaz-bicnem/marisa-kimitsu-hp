import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import Breadcrumb from '@/components/ui/Breadcrumb'
import SectionHeader from '@/components/ui/SectionHeader'
import BookingPanel from '@/components/sections/BookingPanel'
import JsonLd from '@/components/seo/JsonLd'
import { faqSchema } from '@/lib/schema'
import { HPB_COUPON_URL, PHONE, PHONE_TEL, SHOP_INFO } from '@/lib/constants'

/*
 * 店内・設備（2026-12-16 に書き直し。文章の決まりは docs/content-rules.md）。
 * - 写真に写っているものだけを書く（写真は public/LINE_ALBUM_もみほぐしMARISA_260615_N.jpg）
 * - 事実（ベッドの数・駐車場・支払い・営業時間・目印）は lib/constants.ts の SHOP_INFO から読む。
 *   着替え・ドリンクのサービス・2回目以降のクーポンは、ホットペッパービューティーの掲載どおり
 * - 外したもの：衛生の手順（交換・清掃・消毒の決まり）、照明・音楽・香りの演出、更衣室・貴重品の保管、施術中に眠る方が多いなどの決めつけ、
 *   アクセサリーの扱い、お子様連れの対応（確かめられないもの）
 * - FAQPage は、このページに見えている質問だけ（下の SALON_FAQ を表示と構造化データの両方に使う）
 */

const photo = (n: number) => `/LINE_ALBUM_もみほぐしMARISA_260615_${n}.jpg`

/** 「現金・クレジットカード・PayPay」（カードの種類は、お支払いの欄にだけ出す） */
const PAYMENT_SHORT = SHOP_INFO.payment.map((p) => p.replace(/（.*）$/, '')).join('・')

const TITLE = `店内・設備のご案内（ベッド${SHOP_INFO.beds}台・無料駐車場）｜MARISA 君津店`
const DESCRIPTION = `ベッド${SHOP_INFO.beds}台・着替えあり・ドリンクサービスあり。無料駐車場は店舗前と店舗裏（4台）。お支払いは${PAYMENT_SHORT}。君津市杢師の店内を、外観から施術スペースまで写真でご案内します。`

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ['君津 もみほぐし 店内', '君津 リラクゼーションサロン', '君津 もみほぐし 着替え', '君津 もみほぐし 設備', '君津 もみほぐし PayPay'],
  openGraph: {
    siteName: SHOP_INFO.name,
    title: TITLE,
    description: DESCRIPTION,
    url: '/salon',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
    locale: 'ja_JP',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: '/salon' },
}

const AT_A_GLANCE = [
  { label: '施術ベッド', value: `${SHOP_INFO.beds}台（カーテンで仕切り）` },
  { label: '着替え', value: 'お店でご用意しています' },
  { label: 'ドリンク', value: 'サービスあり' },
  { label: '駐車場', value: '無料（店舗前・店舗裏）' },
  { label: 'お支払い', value: PAYMENT_SHORT },
  { label: '営業時間', value: SHOP_INFO.hours },
]

// ご来店の順の写真案内
const TOUR = [
  {
    no: '01',
    en: 'Exterior',
    title: '外観',
    src: photo(1),
    alt: '白い平屋の外観と、「もみほぐし marisa」の看板。正面に木の扉',
    body: [SHOP_INFO.landmark, '正面の木の扉が入口です。'],
  },
  {
    no: '02',
    en: 'Reception',
    title: '受付',
    src: photo(17),
    alt: '木のカウンターと背の高いいすが2脚ある受付。奥に施術ベッド',
    body: ['受付のカウンターで、その日のご希望をうかがいます。', 'ほぐしてほしい部位や、強さの好みをお聞かせください。'],
  },
  {
    no: '03',
    en: 'Treatment Space',
    title: `施術スペース（ベッド${SHOP_INFO.beds}台）`,
    src: photo(31),
    alt: '白いカーテンで仕切った施術スペースが並ぶ店内と、受付のいす',
    body: [`ベッドは${SHOP_INFO.beds}台。それぞれ白いカーテンで仕切っています。`, 'ご家族やご友人と、一緒に受けることもできます。'],
  },
  {
    no: '04',
    en: 'Changing & Drinks',
    title: '着替え・ドリンク',
    src: photo(3),
    alt: 'あたたかい照明の施術ベッド。上にたたんだ着替えが置いてある',
    body: ['着替えはお店で用意しています。', '仕事帰りの服装のままで、お越しください。', 'ドリンクのサービスもあります。'],
  },
]

const GALLERY = [
  { src: photo(2), alt: '入口の扉と、白いカーテンで仕切った店内', caption: '入口側から見た店内' },
  { src: photo(18), alt: '別の角度から見た受付のカウンターといす', caption: '受付のカウンター' },
  { src: photo(36), alt: '白い施術ベッドと、うつぶせのときに顔をのせる枕', caption: '白い施術ベッド' },
  { src: photo(37), alt: 'カーテンに囲まれた施術ベッド', caption: 'カーテンに囲まれた施術ベッド' },
  { src: photo(35), alt: '白いリクライニングチェアと、足をのせる台を置いた部屋', caption: 'リクライニングチェアのある部屋' },
  { src: photo(4), alt: 'ドライフラワーを飾ったカウンターと、明かりのついた壁の飾り棚', caption: '店内の飾り棚' },
]

// 表示と構造化データ（FAQPage）の両方に使う。同じ文になるよう、ここだけで書く
const SALON_FAQ = [
  {
    q: 'ベッドは何台ありますか？個室ですか？',
    a: `ベッドは${SHOP_INFO.beds}台です。それぞれ白いカーテンで仕切っていて、完全個室ではありません。ご家族やご友人と一緒に受けることもできます（ペアのご予約は、事前にお電話で確認をお願いしています）。`,
  },
  {
    q: '着替えは用意されていますか？',
    a: '着替えはお店で用意しています。仕事帰りの服装のままでお越しください。特別な持ち物はいりません。',
  },
  {
    q: 'クレジットカードやPayPayは使えますか？',
    a: `使えます。お支払いは${SHOP_INFO.payment.join('・')}です。`,
  },
  {
    q: '飲み物のサービスはありますか？',
    a: 'あります。ドリンクのサービスをご用意しています。',
  },
]

const RELATED = [
  { href: '/access', label: 'アクセス・駐車場', sub: 'Access' },
  { href: '/first', label: '初めての方へ', sub: 'First Visit' },
  { href: '/concept', label: 'こだわり', sub: 'Concept' },
  { href: '/staff', label: 'スタッフ紹介', sub: 'Staff' },
]

const linkClass = 'text-sm text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500'

export default function SalonPage() {
  return (
    <>
      <JsonLd data={faqSchema(SALON_FAQ)} />

      {/* ===== Header ===== */}
      <div className="bg-sand-100 pt-24 pb-12 lg:pt-32 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: '店内・設備' }]} />
          <div className="mt-4 max-w-3xl">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">Our Salon</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide leading-snug text-stone-800">
              店内・設備のご案内
              <span className="block mt-3 text-base lg:text-lg text-brown-600">
                ベッド{SHOP_INFO.beds}台・着替えあり・ドリンクサービスあり・無料駐車場
              </span>
            </h1>
            <p className="mt-5 text-stone-700 text-sm leading-loose">
              白いカーテンと、あたたかな灯りの店内です。
              はじめての方にも様子がわかるよう、外観から受付、施術スペースまで写真でご案内します。
            </p>
          </div>
        </div>
      </div>

      {/* ===== At a Glance ===== */}
      <section className="py-12 lg:py-16 bg-cream-50" aria-labelledby="salon-glance">
        <div className="max-w-5xl mx-auto px-5 lg:px-8">
          <h2 id="salon-glance" className="sr-only">
            店内・設備の要点
          </h2>
          <dl className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {AT_A_GLANCE.map((f) => (
              <div key={f.label} className="border border-sand-200 bg-cream-50 p-5">
                <dt className="text-xs tracking-widest text-stone-600 mb-1">{f.label}</dt>
                <dd className="text-sm text-stone-800 leading-relaxed">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ===== Salon Tour ===== */}
      <section className="py-16 lg:py-24 bg-cream-100">
        <div className="max-w-6xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Salon Tour" ja="写真で見る店内" lead="外観から受付、施術スペースまで。ご来店の順にご案内します。" centered />
          <ol className="mt-12 space-y-12 lg:space-y-16">
            {TOUR.map((t, i) => (
              <li key={t.no} className="grid gap-6 lg:grid-cols-2 lg:gap-12 items-center">
                <div className={`relative aspect-[4/3] overflow-hidden rounded-sm bg-sand-200 ${i % 2 === 1 ? 'lg:order-2' : ''}`}>
                  <Image src={t.src} alt={t.alt} fill className="object-cover" sizes="(max-width: 1024px) 100vw, 560px" />
                </div>
                <div>
                  <p className="font-en text-4xl font-light text-brown-500 leading-none mb-2">{t.no}</p>
                  <p className="font-en text-xs tracking-widest uppercase text-stone-600 mb-3">{t.en}</p>
                  <h3 className="text-xl font-light tracking-wide text-stone-800 mb-4">{t.title}</h3>
                  <div className="space-y-2 text-sm text-stone-700 leading-loose">
                    {t.body.map((line) => (
                      <p key={line}>{line}</p>
                    ))}
                  </div>
                </div>
              </li>
            ))}
          </ol>

          <h3 className="mt-16 lg:mt-20 text-lg font-light tracking-wide text-stone-800">そのほかの写真</h3>
          <ul className="mt-6 grid grid-cols-2 md:grid-cols-3 gap-3">
            {GALLERY.map((g) => (
              <li key={g.src}>
                <figure>
                  <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-sand-200">
                    <Image src={g.src} alt={g.alt} fill className="object-cover" sizes="(max-width: 768px) 50vw, 370px" />
                  </div>
                  <figcaption className="mt-2 text-xs text-stone-600">{g.caption}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ===== Parking ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-5xl mx-auto px-5 lg:px-8 grid gap-10 md:grid-cols-[2fr_3fr] items-center">
          <div className="relative aspect-[3/4] w-full max-w-sm mx-auto md:max-w-none overflow-hidden rounded-sm bg-sand-200">
            <Image
              src={photo(28)}
              alt="道路から見た白い平屋の外観と、店の前の駐車スペース。道路沿いに「もみほぐし marisa」の看板"
              fill
              className="object-cover"
              sizes="(max-width: 768px) 384px, 400px"
            />
          </div>
          <div>
            <SectionHeader en="Parking" ja="無料駐車場（店舗前・店舗裏）" />
            <p className="mt-2 text-sm text-stone-700 leading-loose">{SHOP_INFO.parkingDetail}</p>
            <p className="mt-3 text-sm text-stone-700">
              お電話：
              <a href={PHONE_TEL} className="text-brown-600 underline underline-offset-2" data-cta="salon-parking">
                {PHONE}
              </a>
            </p>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
              <Link href="/access" className={linkClass}>
                アクセス・道順を見る →
              </Link>
              <Link href="/scene/parking" className={linkClass}>
                車で来る方へ →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Before You Visit ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-6xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="Before You Visit"
            ja="ご来店の前に"
            lead="持ち物、お支払い、2名以上でのご利用について。ご来店の流れは「初めての方へ」にまとめています。"
          />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            <div className="border border-sand-200 bg-cream-50 p-7">
              <h3 className="text-base font-medium text-stone-800 mb-3 tracking-wide">持ち物</h3>
              <div className="space-y-1 text-sm text-stone-700 leading-relaxed">
                <p>特別な持ち物は、いりません。</p>
                <p>着替えはお店で用意しています。</p>
                <p>仕事帰りの服装のままでどうぞ。</p>
              </div>
            </div>
            <div className="border border-sand-200 bg-cream-50 p-7">
              <h3 className="text-base font-medium text-stone-800 mb-3 tracking-wide">お支払い</h3>
              <ul className="space-y-1 text-sm text-stone-700 leading-relaxed list-disc pl-5">
                {SHOP_INFO.payment.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-stone-600 leading-relaxed">
                2回目以降のお客様向けのクーポンもあります（ホットペッパービューティー）。
              </p>
              <p className="mt-2">
                <a
                  href={HPB_COUPON_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-brown-600 underline underline-offset-2"
                  data-cta="salon-coupon"
                >
                  クーポンを見る（ホットペッパービューティー）
                </a>
              </p>
            </div>
            <div className="border border-sand-200 bg-cream-50 p-7">
              <h3 className="text-base font-medium text-stone-800 mb-3 tracking-wide">2名以上で</h3>
              <div className="space-y-1 text-sm text-stone-700 leading-relaxed">
                <p>ベッドが{SHOP_INFO.beds}台あるので、ご家族やご友人と一緒に受けられます。</p>
                <p>ペアのご予約は、事前にお電話で確認をお願いしています。</p>
              </div>
              <p className="mt-3 text-sm">
                <a href={PHONE_TEL} className="text-brown-600 underline underline-offset-2" data-cta="salon-pair">
                  電話する（{PHONE}）
                </a>
              </p>
              <p className="mt-2">
                <Link href="/scene/pair" className={linkClass}>
                  ペア・ご家族でのご利用 →
                </Link>
              </p>
            </div>
          </div>
          <p className="mt-8">
            <Link href="/first" className={linkClass}>
              初めての方へ（ご来店の流れ） →
            </Link>
          </p>
        </div>
      </section>

      {/* ===== FAQ（表示と構造化データは SALON_FAQ の同じ文） ===== */}
      <section className="py-16 lg:py-20 bg-cream-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="FAQ" ja="店内・設備のよくある質問" />
          <dl className="mt-8 divide-y divide-sand-200 border-y border-sand-200">
            {SALON_FAQ.map((f) => (
              <div key={f.q} className="py-5">
                <dt className="font-medium text-stone-800">{f.q}</dt>
                <dd className="mt-2 text-sm text-stone-700 leading-relaxed">{f.a}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6">
            <Link href="/faq" className={linkClass}>
              よくある質問をすべて見る →
            </Link>
          </p>
        </div>
      </section>

      {/* ===== Related ===== */}
      <section className="py-12 bg-cream-50">
        <div className="max-w-4xl mx-auto px-5 lg:px-8">
          <p className="font-en text-xs tracking-widest text-stone-600 uppercase mb-6">Related Pages</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {RELATED.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="border border-sand-200 p-5 bg-cream-50 hover:border-brown-300 transition-colors"
              >
                <p className="font-en text-[11px] tracking-widest text-brown-500 mb-1">{item.sub}</p>
                <p className="text-sm font-medium text-stone-800 tracking-wide">{item.label} →</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <BookingPanel cta="salon-bottom" />
    </>
  )
}
