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
import { courseById, minutesLabel } from '@/data/menu'

/*
 * 袖ケ浦方面から（2026-12-16 に作り直し）。店は君津市杢師にあり、袖ケ浦市内には無いことをはっきり書く。
 * 袖ケ浦駅からの道路の名前は確かめていないので書かない（距離・時間だけ。カーナビ・Googleマップの経路案内へ）
 */

const PATH = '/area/sodegaura'
const FROM = DRIVE_FROM.sodegauraStation
const TITLE = '袖ケ浦からのアクセス｜MARISA 君津店'
const DESCRIPTION = `袖ケ浦駅から君津市杢師の店舗まで約${FROM.km}km・車で${FROM.minutes}が目安です。カーナビの入れ方、館山自動車道の君津ICからの時間、無料駐車場、最終受付${SHOP_INFO.lastOrder}に合わせた予約の考え方をまとめました。`

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ['袖ケ浦 もみほぐし', '袖ケ浦 リラクゼーション', '袖ケ浦 ドライヘッドスパ', '袖ケ浦から 君津'],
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
const PLAN_IDS = ['body-70', 'body-100', 'headset-90']

const faqs = [
  {
    q: '袖ケ浦駅から、どのくらいかかりますか？',
    a: `袖ケ浦駅からは${drive}が目安です。道路の混み具合で前後します。`,
  },
  {
    q: '袖ケ浦からの道順を教えてください。',
    a: `通る道は、出発地によって変わります。カーナビに「${SHOP_INFO.address}」と入れるか、Googleマップの経路案内をお使いください。館山自動車道を使う場合は、君津ICから${DRIVE_FROM.kimitsuIc.minutes}です。`,
  },
  {
    q: `片道${FROM.minutes}かけて行くなら、どのコースがいいですか？`,
    a: '決まりはありません。はじめての方には70分（60分＋10分サービス）が選びやすい長さです。時間をかけて全身をほぐしたい日は、100分（90分＋10分サービス）やヘッドセット90分もあります。',
  },
  {
    q: '夜に袖ケ浦を出ても間に合いますか？',
    a: `最終受付は${SHOP_INFO.lastOrder}です。移動は${FROM.minutes}が目安なので、着く時刻を見込んでご予約ください。空き状況は公式WEB予約の画面で確かめられます。`,
  },
]

const related = [
  { href: '/access', label: 'アクセス・駐車場', note: '地図と、駐車場の停め方' },
  { href: '/scene/parking', label: '車でお越しの方へ', note: '駐車場と、車での来店' },
  { href: '/scene/night', label: '夜遅くのご利用', note: `最終受付${SHOP_INFO.lastOrder}までの使い方` },
  { href: '/scene/holiday', label: '休日のご利用', note: '時間に余裕のある日に' },
  { href: '/area/kisarazu', label: '木更津方面から', note: `木更津駅から車で${DRIVE_FROM.kisarazuStation.minutes}` },
  { href: '/area/futtsu', label: '富津方面（青堀・大貫）から', note: `青堀駅から車で${DRIVE_FROM.aoboriStation.minutes}` },
  { href: '/area', label: '近隣エリアからお越しの方へ', note: '方面ごとの時間の目安' },
  { href: '/guide/head-care', label: 'ヘッドケア（ドライヘッドスパ）とは', note: 'ヘッドセットを選ぶ前に' },
]

export default function AreaSodegauraPage() {
  const plan = PLAN_IDS.map(courseById)
  return (
    <>
      <JsonLd data={faqSchema(faqs)} />

      {/* ===== ページの見出し ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: '近隣エリアから', href: '/area' }, { label: '袖ケ浦から' }]} />
          <div className="mt-4">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">From Sodegaura</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800 leading-snug">
              袖ケ浦方面からお越しの方へ
            </h1>
            <p className="mt-4 text-stone-700 text-sm leading-loose max-w-2xl">
              当店は{SHOP_INFO.address}にあります（袖ケ浦市内ではありません）。袖ケ浦駅からは{drive}が目安です。
            </p>
          </div>
          <dl className="mt-8 grid sm:grid-cols-3 gap-px bg-sand-200 border border-sand-200 max-w-3xl text-sm">
            <div className="bg-cream-50 p-4">
              <dt className="text-xs text-stone-600 mb-1">袖ケ浦駅から</dt>
              <dd className="text-stone-800">{drive}</dd>
            </div>
            <div className="bg-cream-50 p-4">
              <dt className="text-xs text-stone-600 mb-1">館山自動車道を使うとき</dt>
              <dd className="text-stone-800">君津ICから{DRIVE_FROM.kimitsuIc.minutes}</dd>
            </div>
            <div className="bg-cream-50 p-4">
              <dt className="text-xs text-stone-600 mb-1">駐車場</dt>
              <dd className="text-stone-800">{SHOP_INFO.parking}</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* ===== 道順の調べ方 ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="Route"
            ja="道順の調べ方"
            lead="通る道は出発地によって変わるため、ここでは道路の名前をご案内していません。"
          />
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p>カーナビには、住所「{SHOP_INFO.address}」を入れてください。</p>
            <p>スマートフォンなら、Googleマップの経路案内で、その時間の道路の様子に合わせた道順を確かめられます。</p>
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

      {/* ===== 予約の考え方 ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Plan" ja={`片道${FROM.minutes}の移動を見込んだ予約`} />
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p>営業は{SHOP_INFO.hours}です。</p>
            <p className="border-l-2 border-brown-300 pl-4 text-stone-800">
              最終受付の{SHOP_INFO.lastOrder}に間に合うよう、移動の時間を見込んでご予約ください。
            </p>
            <p>予約の画面に出る時間は、お着替えやご相談を含む目安です。コースの時間より長めになります。</p>
          </div>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[420px] text-sm border-collapse">
              <caption className="sr-only">コースの時間と、予約の枠の目安</caption>
              <thead>
                <tr className="bg-stone-800 text-cream-50 text-xs">
                  <th scope="col" className="p-3 text-left font-medium tracking-wide">コース</th>
                  <th scope="col" className="p-3 text-left font-medium tracking-wide">施術の時間</th>
                  <th scope="col" className="p-3 text-left font-medium tracking-wide">予約の枠（目安）</th>
                </tr>
              </thead>
              <tbody>
                {plan.map((c) => (
                  <tr key={c.id} className="border-b border-sand-200">
                    <th scope="row" className="p-3 text-left font-normal text-stone-800">{c.name}</th>
                    <td className="p-3 text-stone-700 whitespace-nowrap">{minutesLabel(c)}</td>
                    <td className="p-3 text-stone-700 whitespace-nowrap">約{c.slotMinutes}分</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-6 space-y-4 text-sm text-stone-700 leading-loose">
            <p>帰りも同じくらいの運転になります。帰る前に、ひと息つく時間も見込んでおくと慌てません。</p>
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
            ja="移動の時間に見合うコース"
            lead="決まりはありません。移動の時間をかけて来る日は、長めのコースを選ぶ方法もあります。"
          />
          <div className="mt-8 max-w-3xl space-y-3 text-sm text-stone-700 leading-loose">
            <p>はじめての方には、70分（60分＋10分サービス）が選びやすい長さです。</p>
            <p>時間をかけて全身をほぐしたい日は、100分（90分＋10分サービス）があります。</p>
            <p>頭まわりもほぐしたい日は、全身のもみほぐしにヘッドケアを15分組み合わせるヘッドセット90分があります。</p>
          </div>
          <div className="mt-10">
            <CourseCards ids={PLAN_IDS} cta="area-sodegaura-courses" />
          </div>
          <div className="mt-6">
            <ReviewSummary compact />
          </div>
        </div>
      </section>

      {/* ===== よくある質問 ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="FAQ" ja="袖ケ浦方面からのよくある質問" />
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

      <BookingPanel cta="area-sodegaura-bottom" />
    </>
  )
}
