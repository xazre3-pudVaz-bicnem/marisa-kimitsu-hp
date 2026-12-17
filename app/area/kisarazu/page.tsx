import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import Breadcrumb from '@/components/ui/Breadcrumb'
import SectionHeader from '@/components/ui/SectionHeader'
import CourseCards from '@/components/sections/CourseCards'
import BookingPanel from '@/components/sections/BookingPanel'
import ReviewSummary from '@/components/sections/ReviewSummary'
import JsonLd from '@/components/seo/JsonLd'
import { faqSchema } from '@/lib/schema'
import { DRIVE_FROM, PHONE, PHONE_TEL, SHOP_INFO } from '@/lib/constants'
import { courseById } from '@/data/menu'

/*
 * 木更津方面から（2026-12-16 に作り直し）。店は君津市杢師にあり、木更津市内には無いことをはっきり書く。
 * 木更津の名所・地元の事情は書かない（確かめていないため）。来る人に役立つこと（距離・道順・駐車場・受付の時間）だけ。
 * 道順：木更津駅 → 国道16号 → 国道127号（2026-12-16 の経路計算。content-guard の route は warn。確かめた道なので残す）
 */

const PATH = '/area/kisarazu'
const FROM = DRIVE_FROM.kisarazuStation
const TITLE = '木更津からのアクセス｜MARISA 君津店'
const DESCRIPTION = `木更津駅から君津市杢師の店舗まで約${FROM.km}km・車で${FROM.minutes}が目安です。道順の一例、無料駐車場、最終受付${SHOP_INFO.lastOrder}に間に合う予約の考え方、仕事帰りに選びやすいコースをまとめました。`

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ['木更津 もみほぐし', '木更津 リラクゼーション', '木更津 ドライヘッドスパ', '木更津 足つぼ', '木更津から 君津'],
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: PATH,
    siteName: SHOP_INFO.name,
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
    locale: 'ja_JP',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: PATH },
}

const drive = `約${FROM.km}km・車で${FROM.minutes}`
const ROUTE = '国道16号から国道127号へ進む道順'

const faqs = [
  {
    q: '木更津市内にお店はありますか？',
    a: `当店の所在地は${SHOP_INFO.address}です（木更津市内ではありません）。木更津駅からは${drive}が目安です。`,
  },
  {
    q: '木更津駅からは、どの道を通りますか？',
    a: `${ROUTE}が一例です。道路状況やカーナビの設定で変わるため、カーナビには「${SHOP_INFO.address}」と入れてください。`,
  },
  {
    q: '仕事帰りに木更津から行く場合、何時までに着けばいいですか？',
    a: `最終受付は${SHOP_INFO.lastOrder}です。木更津駅からの移動は${FROM.minutes}が目安なので、道路の混み具合も見込んでご予約ください。空き状況は公式WEB予約の画面で確かめられます。`,
  },
  {
    q: '館山自動車道を使って行くこともできますか？',
    a: `はい。君津ICからは車で${DRIVE_FROM.kimitsuIc.minutes}です。高速道路と一般道のどちらが早いかは、時間帯や出発地によって変わります。`,
  },
]

const related = [
  { href: '/access', label: 'アクセス・駐車場', note: '地図と、駐車場の停め方' },
  { href: '/scene/after-work', label: '仕事帰りのご利用', note: '帰り道に寄るときのこと' },
  { href: '/scene/night', label: '夜遅くのご利用', note: `最終受付${SHOP_INFO.lastOrder}までの使い方` },
  { href: '/scene/parking', label: '車でお越しの方へ', note: '駐車場と、車での来店' },
  { href: '/area/futtsu', label: '富津方面（青堀・大貫）から', note: `青堀駅から車で${DRIVE_FROM.aoboriStation.minutes}` },
  { href: '/area/sodegaura', label: '袖ケ浦方面から', note: `袖ケ浦駅から車で${DRIVE_FROM.sodegauraStation.minutes}` },
  { href: '/area', label: '近隣エリアからお越しの方へ', note: '方面ごとの時間の目安' },
  { href: '/guide/course-selection', label: 'コースの選び方', note: '時間・部位・セットで選ぶ' },
]

export default function AreaKisarazuPage() {
  const body70 = courseById('body-70')
  return (
    <>
      <JsonLd data={faqSchema(faqs)} />

      {/* ===== ページの見出し ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: '近隣エリアから', href: '/area' }, { label: '木更津から' }]} />
          <div className="mt-4">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">From Kisarazu</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800 leading-snug">
              木更津方面からお越しの方へ
            </h1>
            <p className="mt-4 text-stone-700 text-sm leading-loose max-w-2xl">
              当店は{SHOP_INFO.address}にあります（木更津市内ではありません）。木更津駅からは{drive}が目安です。
            </p>
          </div>
          <dl className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-px bg-sand-200 border border-sand-200 max-w-4xl text-sm">
            <div className="bg-cream-50 p-4">
              <dt className="text-xs text-stone-600 mb-1">木更津駅から</dt>
              <dd className="text-stone-800">{drive}</dd>
            </div>
            <div className="bg-cream-50 p-4">
              <dt className="text-xs text-stone-600 mb-1">道順の一例</dt>
              <dd className="text-stone-800">国道16号 → 国道127号</dd>
            </div>
            <div className="bg-cream-50 p-4">
              <dt className="text-xs text-stone-600 mb-1">駐車場</dt>
              <dd className="text-stone-800">{SHOP_INFO.parking}</dd>
            </div>
            <div className="bg-cream-50 p-4">
              <dt className="text-xs text-stone-600 mb-1">最終受付</dt>
              <dd className="text-stone-800">{SHOP_INFO.lastOrder}（{SHOP_INFO.closeTime}閉店）</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* ===== 道順 ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="Route"
            ja="木更津駅からの道順"
            lead="経路の一例です。道路状況やカーナビの設定で変わります。"
          />
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p>木更津駅からは、{ROUTE}が一例です。距離は約{FROM.km}km、時間は{FROM.minutes}が目安です。</p>
            <p>カーナビには、住所「{SHOP_INFO.address}」を入れてください。スマートフォンなら、Googleマップの経路案内も使えます。</p>
            <p>館山自動車道を使う場合は、君津ICから{DRIVE_FROM.kimitsuIc.minutes}です。</p>
            <p>着いたら、{SHOP_INFO.landmark}</p>
          </div>
          <a
            href={SHOP_INFO.googleMapRouteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center border border-brown-400 text-brown-600 text-xs tracking-widest px-5 py-2.5 hover:bg-brown-500 hover:text-cream-50 transition-colors"
          >
            Googleマップで経路を見る
          </a>
          <figure className="mt-10">
            <Image
              src="/LINE_ALBUM_もみほぐしMARISA_260615_1.jpg"
              alt="白い平屋の店舗の正面。入口の上に「もみほぐし marisa」の看板がある"
              width={2048}
              height={1365}
              sizes="(min-width: 768px) 720px, 100vw"
              className="w-full h-auto"
            />
            <figcaption className="mt-2 text-xs text-stone-600">店舗の正面。白い建物と看板が目印です。</figcaption>
          </figure>
        </div>
      </section>

      {/* ===== 駐車場 ===== */}
      <section className="py-16 lg:py-20 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Parking" ja="駐車場" />
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p>{SHOP_INFO.parkingDetail}</p>
            <p>
              停め方の詳しいご案内は、
              <Link href="/scene/parking" className="text-brown-600 underline underline-offset-2">
                車でお越しの方へ
              </Link>
              のページにまとめています。
            </p>
          </div>
        </div>
      </section>

      {/* ===== 仕事帰りの時間 ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="After Work" ja="仕事帰りに木更津から寄るとき" />
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p>営業は{SHOP_INFO.hours}です。</p>
            <p className="border-l-2 border-brown-300 pl-4 text-stone-800">
              最終受付の{SHOP_INFO.lastOrder}に間に合うよう、移動の時間を見込んでご予約ください。
            </p>
            <p>
              予約の画面に出る時間は、お着替えやご相談を含む目安です。
              {body70.minutes}分のコースなら、予約の枠は約{body70.slotMinutes}分です。
            </p>
            <p>空き状況は、公式WEB予約の画面で確かめられます。当日のご予約も受け付けています。</p>
            <p>
              遅れそうなときは、
              <a href={PHONE_TEL} className="text-brown-600 underline underline-offset-2">
                お電話（{PHONE}）
              </a>
              でお知らせください。
            </p>
          </div>
        </div>
      </section>

      {/* ===== コース ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-5xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="Courses"
            ja="仕事帰りに選びやすいコース"
            lead="コースに決まりはありません。着く時間と帰りの時間に合わせて選べます。"
          />
          <div className="mt-8 max-w-3xl space-y-3 text-sm text-stone-700 leading-loose">
            <p>遅い時間に着く日は、首・肩・背中・腰を中心にほぐす45分があります。</p>
            <p>はじめての方には、70分（60分＋10分サービス）が選びやすい長さです。</p>
            <p>頭まわりもほぐしたい日は、ヘッドセットがあります。ヘッドケアは髪を濡らさないので、そのまま帰れます。</p>
          </div>
          <div className="mt-10">
            <CourseCards ids={['body-45', 'body-70', 'headset-60']} cta="area-kisarazu-courses" />
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <ReviewSummary compact />
            <Link href="/guide/course-selection" className="text-xs tracking-widest text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500">
              コースの選び方を読む →
            </Link>
          </div>
        </div>
      </section>

      {/* ===== よくある質問 ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="FAQ" ja="木更津方面からのよくある質問" />
          <div className="mt-8 space-y-4">
            {faqs.map((f) => (
              <div key={f.q} className="border border-sand-200 bg-sand-100 p-6">
                <h3 className="text-sm font-medium text-stone-800 mb-3 leading-snug tracking-wide">
                  <span className="font-en text-brown-600 mr-2" aria-hidden="true">
                    Q.
                  </span>
                  {f.q}
                </h3>
                <p className="text-sm text-stone-700 leading-loose pl-5">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== あわせて読みたい ===== */}
      <section className="py-12 lg:py-16 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <h2 className="text-base font-medium tracking-wide text-stone-800 mb-5">あわせて読みたい</h2>
          <ul className="grid sm:grid-cols-2 gap-3">
            {related.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="block h-full border border-sand-300 bg-cream-50 px-4 py-3 hover:border-brown-300 transition-colors"
                >
                  <span className="block text-sm text-stone-800">{l.label}</span>
                  <span className="block mt-0.5 text-xs text-stone-600">{l.note}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <BookingPanel cta="area-kisarazu-bottom" />
    </>
  )
}
