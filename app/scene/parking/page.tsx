import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import Breadcrumb from '@/components/ui/Breadcrumb'
import SectionHeader from '@/components/ui/SectionHeader'
import ReserveButton from '@/components/ui/ReserveButton'
import CourseCards from '@/components/sections/CourseCards'
import BookingPanel from '@/components/sections/BookingPanel'
import JsonLd from '@/components/seo/JsonLd'
import { faqSchema } from '@/lib/schema'
import { DRIVE_FROM, PHONE, PHONE_TEL, SHOP_INFO } from '@/lib/constants'
import { courseById } from '@/data/menu'

/*
 * 車で来る：無料駐車場（店舗前・店舗裏。店舗裏は4台）、目印、カーナビ用の住所、各方面からの距離（DRIVE_FROM）。
 * 店舗前の台数は確かめられていないので書かない（docs/content-rules.md 6）
 */

const b70 = courseById('body-70')
const b100 = courseById('body-100')
const fs60 = courseById('footset-60')

export const metadata: Metadata = {
  title: '車で来店・無料駐車場のご案内｜MARISA 君津店',
  description: `${SHOP_INFO.parking}。${SHOP_INFO.station}、${SHOP_INFO.interchange}。カーナビ用の住所と、木更津・富津・袖ケ浦方面からの距離の目安もまとめました。`,
  keywords: ['君津 もみほぐし 車', '車で行ける もみほぐし 君津', '君津 リラクゼーション 駐車場あり'],
  openGraph: {
    title: '車で来店・無料駐車場のご案内｜MARISA 君津店',
    description: `${SHOP_INFO.parking}。各方面からの距離の目安と、カーナビ用の住所。`,
    url: '/scene/parking',
    siteName: SHOP_INFO.name,
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
    locale: 'ja_JP',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: '/scene/parking' },
}

const FACTS = [
  '駐車無料',
  '店舗前・店舗裏',
  'カーナビ用の住所あり',
  `最終受付 ${SHOP_INFO.lastOrder}`,
]

const DISTANCES = Object.values(DRIVE_FROM)

const FAQS = [
  {
    q: '店舗前が空いていないときは、どこに停めればいいですか？',
    a: `${SHOP_INFO.parkingDetail}電話番号は${PHONE}です。`,
  },
  {
    q: 'はじめて車で行くとき、目印はありますか？',
    a: `${SHOP_INFO.landmark}カーナビには、住所の「${SHOP_INFO.address}」を入れてください。`,
  },
  {
    q: '館山自動車道の君津ICからは、どのくらいかかりますか？',
    a: `${SHOP_INFO.interchange}です。時間は、道路の混み具合で前後します。`,
  },
  {
    q: '長く運転したあとに受けるなら、どのコースがいいですか？',
    a: `腰・背中まわりを中心にほぐしたい日は、計${b70.minutes}分か計${b100.minutes}分のコースが選びやすい長さです。脚・足裏まで受けたい日は、${fs60.name}（${fs60.breakdown}）があります。`,
  },
]

const RELATED = [
  { label: 'アクセス・駐車場', href: '/access', desc: '地図と、来かたの詳しい案内' },
  { label: '木更津方面から', href: '/area/kisarazu', desc: '木更津から車で来るときの道のり' },
  { label: '富津方面から', href: '/area/futtsu', desc: '青堀・大貫・富津市役所の方から' },
  { label: '袖ケ浦方面から', href: '/area/sodegaura', desc: '袖ケ浦から車で来るときの目安' },
  { label: '車の運転のあと', href: '/symptom/commute-fatigue', desc: '長く運転した日の、コースの選び方' },
  { label: '夜遅くに', href: '/scene/night', desc: '閉店までに収まるコースの、開始の時刻の目安' },
]

const linkCls = 'text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500'

export default function SceneParkingPage() {
  return (
    <>
      <JsonLd data={faqSchema(FAQS)} />

      {/* ===== Hero ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: 'ご利用シーン', href: '/scene' }, { label: '車で来る' }]} />
          <div className="mt-4 max-w-2xl">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">By Car</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800 leading-snug">
              車でお越しの方へ。
              <br />
              無料駐車場は店舗前と店舗裏に
            </h1>
            <p className="mt-5 text-stone-700 text-sm leading-loose">
              無料の駐車場が、店舗前と店舗裏にあります。{SHOP_INFO.station}、{SHOP_INFO.interchange}です。
              カーナビに入れる住所と、各方面からの距離の目安をまとめました。
            </p>
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="駐車場と距離">
              {FACTS.map((f) => (
                <li key={f} className="text-xs tracking-wide text-brown-700 bg-cream-50 border border-sand-300 px-3 py-1.5">
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-col sm:flex-row gap-3" data-cta="parking-hero">
              <ReserveButton label="空き状況を見る・予約する" cta="parking-hero" />
              <a
                href={SHOP_INFO.googleMapRouteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-7 py-3.5 text-sm tracking-widest border border-brown-400 text-brown-600 hover:bg-cream-50 transition-colors"
              >
                道順を見る（Googleマップ）
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* ===== 駐車場の場所 ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-6xl mx-auto px-5 lg:px-8 grid md:grid-cols-[1fr_1.3fr] gap-10 lg:gap-14 items-start">
          <figure>
            <div className="relative aspect-[3/4] overflow-hidden">
              <Image
                src="/LINE_ALBUM_もみほぐしMARISA_260615_28.jpg"
                alt="道路から見た店の外観。白い平屋の前に、白線で区切られた駐車スペースがある"
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 40vw"
              />
            </div>
            <figcaption className="mt-2 text-xs text-stone-600">店舗前の駐車スペース。店舗裏にも駐車場があります。</figcaption>
          </figure>
          <div>
            <SectionHeader en="Parking" ja="駐車場と目印" />
            <dl className="mt-8 space-y-6 text-sm text-stone-700 leading-loose">
              <div>
                <dt className="text-xs tracking-widest text-stone-600 mb-1">駐車場</dt>
                <dd>{SHOP_INFO.parkingDetail}</dd>
              </div>
              <div>
                <dt className="text-xs tracking-widest text-stone-600 mb-1">目印</dt>
                <dd>{SHOP_INFO.landmark}</dd>
              </div>
              <div>
                <dt className="text-xs tracking-widest text-stone-600 mb-1">カーナビ・地図アプリに入れる住所</dt>
                <dd>
                  〒{SHOP_INFO.postalCode} {SHOP_INFO.address}
                </dd>
              </div>
              <div>
                <dt className="text-xs tracking-widest text-stone-600 mb-1">満車のとき・停め方がわからないとき</dt>
                <dd data-cta="parking-phone">
                  お電話でお知らせください（
                  <a href={PHONE_TEL} className={linkCls}>
                    {PHONE}
                  </a>
                  ）。
                </dd>
              </div>
            </dl>
            <div className="mt-8 flex flex-wrap gap-3" data-cta="parking-route">
              <a
                href={SHOP_INFO.googleMapRouteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center bg-brown-500 text-cream-50 px-6 py-3 text-xs tracking-widest hover:bg-brown-600 transition-colors"
              >
                Googleマップで道順を見る
              </a>
              <a
                href={SHOP_INFO.googleMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center border border-brown-400 text-brown-600 px-6 py-3 text-xs tracking-widest hover:bg-cream-100 transition-colors"
              >
                地図で場所を見る
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ===== 各方面からの距離 ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="Distance"
            ja="各方面からの距離の目安"
            lead="経路の計算による目安です。時間は、道路の混み具合で前後します。"
          />
          <table className="mt-8 w-full text-sm border-t border-sand-300">
            <caption className="sr-only">各方面から車で来るときの距離と時間の目安</caption>
            <thead>
              <tr className="border-b border-sand-300 text-xs text-stone-600">
                <th scope="col" className="py-3 pr-4 text-left font-normal">出発地</th>
                <th scope="col" className="py-3 pr-4 text-left font-normal">距離</th>
                <th scope="col" className="py-3 text-left font-normal">車での時間</th>
              </tr>
            </thead>
            <tbody>
              {DISTANCES.map((d) => (
                <tr key={d.label} className="border-b border-sand-300">
                  <th scope="row" className="py-3 pr-4 text-left font-medium text-stone-800">
                    {d.label}
                  </th>
                  <td className="py-3 pr-4 text-stone-700 whitespace-nowrap">{d.km === null ? '―' : `約${d.km}km`}</td>
                  <td className="py-3 text-stone-700 whitespace-nowrap">{d.minutes}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p>
              木更津・富津・袖ケ浦の方からの道のりは、
              <Link href="/area/kisarazu" className={linkCls}>
                木更津方面から
              </Link>
              ・
              <Link href="/area/futtsu" className={linkCls}>
                富津方面から
              </Link>
              ・
              <Link href="/area/sodegaura" className={linkCls}>
                袖ケ浦方面から
              </Link>
              のページにまとめています。
            </p>
            <p>車以外では、{SHOP_INFO.bus}です。</p>
          </div>
        </div>
      </section>

      {/* ===== コース ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="Courses"
            ja="運転のあとに選びやすいコース"
            lead="ほぐしてほしい部位は、受付のときにお伝えください。料金は税込です。"
          />
          <div className="mt-10">
            <CourseCards ids={['body-70', 'body-100', 'footset-60']} cta="parking-courses" />
          </div>
          <ul className="mt-10 max-w-3xl space-y-3 text-sm text-stone-700 leading-relaxed list-disc pl-5">
            <li>
              長く運転した日に、腰・背中まわりを中心にほぐしたいときは、計{b70.minutes}分か計{b100.minutes}分。
              どちらも、10分をお好きな部位に使えます。
            </li>
            <li>
              脚・足裏まで受けたい日は、{fs60.name}（{fs60.breakdown}）。
            </li>
            <li>
              受けたあとは、すぐに車を出さず、少し休んでから運転してください。
              <Link href="/guide/after-care" className={linkCls}>
                施術のあとの過ごし方
              </Link>
            </li>
          </ul>
          <p className="mt-6 max-w-3xl text-sm text-stone-700 leading-relaxed">
            運転のあとのコースの選び方は、
            <Link href="/symptom/commute-fatigue" className={linkCls}>
              車の運転のあと
            </Link>
            のページにもまとめています。
          </p>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="FAQ" ja="駐車場・車での来店についてのご質問" />
          <div className="mt-8 space-y-4">
            {FAQS.map((f) => (
              <div key={f.q} className="border border-sand-200 bg-cream-50 p-6">
                <h3 className="text-sm font-medium text-stone-800 mb-3 leading-snug tracking-wide">
                  <span className="font-en text-brown-500 mr-2" aria-hidden="true">
                    Q.
                  </span>
                  {f.q}
                </h3>
                <p className="text-sm text-stone-700 leading-loose">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== あわせて読みたい ===== */}
      <section className="py-16 lg:py-20 bg-cream-50">
        <div className="max-w-5xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Related" ja="あわせて読みたい" />
          <ul className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {RELATED.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="group block h-full border border-sand-200 bg-cream-50 p-5 hover:border-brown-300 transition-colors">
                  <span className="block text-sm font-medium text-stone-800 tracking-wide group-hover:text-brown-500">{l.label}</span>
                  <span className="mt-1.5 block text-xs text-stone-600 leading-relaxed">{l.desc}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <BookingPanel cta="parking-bottom" />
    </>
  )
}
