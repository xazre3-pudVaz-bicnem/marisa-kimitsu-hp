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
 * 富津方面（青堀・大貫）から（2026-12-16 に作り直し）。青堀だけのページは作らず、ここで青堀・富津市役所・大貫をまとめる。
 * 店は君津市杢師にあり、富津市内には無いことをはっきり書く。富津の名所・地元の事情は書かない。
 * 道順は青堀駅からのものだけ確かめた（県道157号 → 人見大橋 → 県道225号 → 県道158号。2026-12-16 の経路計算）。
 * 富津市役所・大貫駅からは距離と時間だけ（道路の名前は確かめていない）
 */

const PATH = '/area/futtsu'
const AOBORI = DRIVE_FROM.aoboriStation
const CITY_HALL = DRIVE_FROM.futtsuCityHall
const ONUKI = DRIVE_FROM.onukiStation
const TITLE = '富津（青堀・大貫）からのアクセス｜MARISA 君津店'
const DESCRIPTION = `青堀駅から君津市杢師の店舗まで約${AOBORI.km}km・${AOBORI.minutes}、富津市役所から約${CITY_HALL.km}km、大貫駅から約${ONUKI.km}km・${ONUKI.minutes}（車の目安）。青堀駅からの道順と無料駐車場、予約の考え方をご案内します。`

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ['富津 もみほぐし', '青堀 もみほぐし', '大貫 もみほぐし', '富津 リラクゼーション', '富津から 君津'],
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

const ROUTE = '県道157号を進んで人見大橋を渡り、県道225号から県道158号へ進む道順'

const faqs = [
  {
    q: '青堀駅からは、どの道を通りますか？',
    a: `${ROUTE}が一例です。距離は約${AOBORI.km}km、車で${AOBORI.minutes}が目安です。`,
  },
  {
    q: '大貫駅のあたりからだと、どのくらいかかりますか？',
    a: `大貫駅からは約${ONUKI.km}km、車で${ONUKI.minutes}が目安です。道順は出発地で変わるため、カーナビには「${SHOP_INFO.address}」と入れてください。`,
  },
  {
    q: '富津市役所のあたりからだと、どのくらいですか？',
    a: `富津市役所からは約${CITY_HALL.km}km、車で${CITY_HALL.minutes}が目安です。道路の混み具合で前後します。`,
  },
]

const related = [
  { href: '/access', label: 'アクセス・駐車場', note: '地図と、駐車場の停め方' },
  { href: '/scene/parking', label: '車でお越しの方へ', note: '駐車場と、車での来店' },
  { href: '/scene/holiday', label: '休日のご利用', note: '時間に余裕のある日に' },
  { href: '/scene/same-day', label: '当日のご予約', note: '今日行きたいときの予約のしかた' },
  { href: '/area/kisarazu', label: '木更津方面から', note: `木更津駅から車で${DRIVE_FROM.kisarazuStation.minutes}` },
  { href: '/area/sodegaura', label: '袖ケ浦方面から', note: `袖ケ浦駅から車で${DRIVE_FROM.sodegauraStation.minutes}` },
  { href: '/area', label: '近隣エリアからお越しの方へ', note: '方面ごとの時間の目安' },
  { href: '/guide/foot-reflexology', label: '足つぼ・リフレクソロジーとは', note: '足つぼセットを選ぶ前に' },
]

export default function AreaFuttsuPage() {
  const body100 = courseById('body-100')
  return (
    <>
      <JsonLd data={faqSchema(faqs)} />

      {/* ===== ページの見出し ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: '近隣エリアから', href: '/area' }, { label: '富津から' }]} />
          <div className="mt-4">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">From Futtsu</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800 leading-snug">
              富津方面（青堀・大貫）からお越しの方へ
            </h1>
            <p className="mt-4 text-stone-700 text-sm leading-loose max-w-2xl">
              当店は{SHOP_INFO.address}にあります（富津市内ではありません）。青堀駅からは約{AOBORI.km}km・車で{AOBORI.minutes}、大貫駅からは約{ONUKI.km}km・車で{ONUKI.minutes}が目安です。
            </p>
          </div>
        </div>
      </div>

      {/* ===== 出発地ごとの目安 ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="Distance"
            ja="出発地ごとの目安"
            lead="2026年12月に地図の経路計算で調べた目安です。道路の混み具合で前後します。"
          />
          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[420px] text-sm border-collapse">
              <caption className="sr-only">富津市内の出発地から店舗までの距離と、車での時間の目安</caption>
              <thead>
                <tr className="bg-stone-800 text-cream-50 text-xs">
                  <th scope="col" className="p-3 text-left font-medium tracking-wide">出発地</th>
                  <th scope="col" className="p-3 text-left font-medium tracking-wide">距離</th>
                  <th scope="col" className="p-3 text-left font-medium tracking-wide">車での時間（目安）</th>
                </tr>
              </thead>
              <tbody>
                {[AOBORI, CITY_HALL, ONUKI].map((d) => (
                  <tr key={d.label} className="border-b border-sand-200">
                    <th scope="row" className="p-3 text-left font-normal text-stone-800">{d.label}</th>
                    <td className="p-3 text-stone-700">約{d.km}km</td>
                    <td className="p-3 text-stone-700">{d.minutes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ===== 道順 ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="Route"
            ja="青堀駅からの道順"
            lead="経路の一例です。道路状況やカーナビの設定で変わります。"
          />
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p>青堀駅からは、{ROUTE}が一例です。</p>
            <p>富津市役所や大貫駅のあたりからは、出発地によって通る道が変わります。</p>
            <p>
              カーナビには、住所「{SHOP_INFO.address}」を入れてください。スマートフォンなら、Googleマップの経路案内も使えます。
            </p>
            <p>館山自動車道を使う場合は、君津ICから{DRIVE_FROM.kimitsuIc.minutes}です。</p>
          </div>
          <a
            href={SHOP_INFO.googleMapRouteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center border border-brown-400 text-brown-600 text-xs tracking-widest px-5 py-2.5 hover:bg-brown-500 hover:text-cream-50 transition-colors"
          >
            Googleマップで経路を見る
          </a>
        </div>
      </section>

      {/* ===== 着いたら・駐車場 ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-5xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Parking" ja="着いたら・駐車場" />
          <div className="mt-10 grid gap-10 md:grid-cols-[1fr_280px] md:items-start">
            <div className="space-y-4 text-sm text-stone-700 leading-loose">
              <p>{SHOP_INFO.landmark}</p>
              <p>{SHOP_INFO.parkingDetail}</p>
              <p>
                停め方の詳しいご案内は、
                <Link href="/scene/parking" className="text-brown-600 underline underline-offset-2">
                  車でお越しの方へ
                </Link>
                のページにまとめています。
              </p>
            </div>
            <figure className="max-w-xs mx-auto md:max-w-none">
              <Image
                src="/LINE_ALBUM_もみほぐしMARISA_260615_28.jpg"
                alt="道路側から見た店舗。白い平屋の前に駐車スペースがあり、道路沿いに「もみほぐし marisa」の看板が立っている"
                width={1108}
                height={1477}
                sizes="(min-width: 768px) 280px, 320px"
                className="w-full h-auto"
              />
              <figcaption className="mt-2 text-xs text-stone-600">道路側から見た店舗と、店の前の駐車スペース</figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* ===== 予約の時間 ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Timing" ja="移動の時間を見込んだ予約" />
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p>営業は{SHOP_INFO.hours}です。大貫駅のあたりからは、移動に{ONUKI.minutes}かかります。</p>
            <p className="border-l-2 border-brown-300 pl-4 text-stone-800">
              最終受付の{SHOP_INFO.lastOrder}に間に合うよう、移動の時間を見込んでご予約ください。
            </p>
            <p>
              予約の枠は、お着替えやご相談を含む目安です。{body100.minutes}分のコースなら、約{body100.slotMinutes}分を見込んでください。
            </p>
            <p>空き状況は、公式WEB予約の画面で確かめられます。</p>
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
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-5xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="Courses"
            ja="車で来る日に選びやすいコース"
            lead="コースに決まりはありません。移動の時間とのバランスで選べます。"
          />
          <div className="mt-8 max-w-3xl space-y-3 text-sm text-stone-700 leading-loose">
            <p>はじめての方には、70分（60分＋10分サービス）が選びやすい長さです。</p>
            <p>時間をかけて全身をほぐしたい日は、100分（90分＋10分サービス）があります。</p>
            <p>立ち仕事や歩いた日には、全身のもみほぐしに足つぼを30分組み合わせる足つぼセットもあります。</p>
          </div>
          <div className="mt-10">
            <CourseCards ids={['body-70', 'body-100', 'footset-90']} cta="area-futtsu-courses" />
          </div>
          <div className="mt-6">
            <ReviewSummary compact />
          </div>
        </div>
      </section>

      {/* ===== よくある質問 ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="FAQ" ja="富津方面からのよくある質問" />
          <div className="mt-8 space-y-4">
            {faqs.map((f) => (
              <div key={f.q} className="border border-sand-200 bg-cream-50 p-6">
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
      <section className="py-12 lg:py-16 bg-cream-50">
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

      <BookingPanel cta="area-futtsu-bottom" />
    </>
  )
}
