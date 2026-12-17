import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import Breadcrumb from '@/components/ui/Breadcrumb'
import SectionHeader from '@/components/ui/SectionHeader'
import ReserveButton from '@/components/ui/ReserveButton'
import BookingPanel from '@/components/sections/BookingPanel'
import JsonLd from '@/components/seo/JsonLd'
import { faqSchema } from '@/lib/schema'
import { DRIVE_FROM, PHONE, PHONE_TEL, SHOP_INFO } from '@/lib/constants'

/*
 * アクセス・駐車場（2026-12-16 に書き直し）。
 * - 事実は lib/constants.ts（SHOP_INFO・DRIVE_FROM）だけから出す。道路の名前は確かめたものしか書かない（ここでは書かない）
 * - 店の構造化データ（HealthAndBeautyBusiness）は app/layout.tsx で全ページに1つ。ここで重ねない
 * - もとの /area/kimitsu-station・/area/kimitsu-ic は、このページへ 301（data/redirects.json）。君津駅・君津ICからの案内はここに書く
 */
export const metadata: Metadata = {
  title: 'アクセス・駐車場｜君津駅から車で約5分・無料駐車場あり｜MARISA 君津店',
  description: `千葉県君津市杢師3-20-10（〒${SHOP_INFO.postalCode}）。君津駅から車で約5分、君津ICから約10分。店舗前と店舗裏に無料駐車場（店舗裏は4台）。バス停「杢師4丁目」から徒歩約2分。営業${SHOP_INFO.hours}。`,
  keywords: ['君津 もみほぐし 駐車場', '君津駅 もみほぐし', '君津IC もみほぐし', '杢師 もみほぐし', 'MARISA 君津 アクセス'],
  openGraph: {
    siteName: SHOP_INFO.name,
    title: 'アクセス・駐車場｜MARISA 君津店',
    description: '君津市杢師3-20-10。君津駅から車で約5分・君津ICから約10分。無料駐車場あり。',
    url: '/access',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
    locale: 'ja_JP',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: '/access' },
}

const INFO = [
  { label: '住所', value: `〒${SHOP_INFO.postalCode} ${SHOP_INFO.address}` },
  { label: '目印', value: SHOP_INFO.landmark },
  { label: '駐車場', value: SHOP_INFO.parkingDetail },
  { label: 'バス', value: SHOP_INFO.bus },
  { label: '電車', value: SHOP_INFO.station },
  { label: '高速道路', value: SHOP_INFO.interchange },
  { label: '営業時間', value: SHOP_INFO.hours },
  { label: '定休日', value: SHOP_INFO.closedDays },
  { label: 'お支払い', value: SHOP_INFO.payment.join('・') },
]

const DRIVE_ROWS = [
  DRIVE_FROM.kimitsuStation,
  DRIVE_FROM.kimitsuIc,
  DRIVE_FROM.aoboriStation,
  DRIVE_FROM.kisarazuStation,
  DRIVE_FROM.futtsuCityHall,
  DRIVE_FROM.sodegauraStation,
  DRIVE_FROM.onukiStation,
]

const FAQ = [
  {
    q: '駐車場はありますか？料金はかかりますか？',
    a: `無料の駐車場があります。${SHOP_INFO.parkingDetail}`,
  },
  {
    q: '君津駅から歩いて行けますか？',
    a: `君津駅からは約${DRIVE_FROM.kimitsuStation.km}kmあるため、お車・タクシー・バスが便利です。バスの場合は、${SHOP_INFO.bus}です。`,
  },
  {
    q: 'カーナビや地図アプリには何を入れればいいですか？',
    a: `「${SHOP_INFO.address}」と入れてください。${SHOP_INFO.landmark}`,
  },
  {
    q: '道に迷ったときはどうすればいいですか？',
    a: `お電話（${PHONE}）でお知らせください。今いる場所をうかがって、ご案内します。`,
  },
]

export default function AccessPage() {
  return (
    <>
      <JsonLd data={faqSchema(FAQ)} />

      {/* ===== Header ===== */}
      <div className="bg-sand-100 pt-24 pb-12 lg:pt-32 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: 'アクセス・駐車場' }]} />
          <div className="mt-4 max-w-3xl">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">Access</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800">
              アクセス・駐車場
              <span className="block mt-3 text-base lg:text-lg text-brown-600">君津市杢師3-20-10／君津駅から車で約5分</span>
            </h1>
            <p className="mt-5 text-stone-700 text-sm leading-loose">
              お店は君津市杢師にあります。君津駅から車で約5分、館山自動車道の君津ICから約10分。店舗前と店舗裏に無料の駐車場があり、
              木更津・富津・袖ケ浦からもお車で来やすい場所です。
            </p>
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <ReserveButton href={SHOP_INFO.googleMapRouteUrl} cta="access-hero" label="道順を見る（Googleマップ）" />
              <ReserveButton href={PHONE_TEL} cta="access-hero" variant="outline" label={`電話する（${PHONE}）`} />
            </div>
          </div>
        </div>
      </div>

      {/* ===== Info + photo ===== */}
      <section className="py-16 lg:py-20 bg-cream-50">
        <div className="max-w-6xl mx-auto px-5 lg:px-8 grid gap-10 lg:grid-cols-[1fr_1.1fr] items-start">
          <div>
            <SectionHeader en="Shop Info" ja="店舗情報" />
            <dl className="mt-6 divide-y divide-sand-200 text-sm border-y border-sand-200">
              <div className="flex gap-5 py-3">
                <dt className="w-24 shrink-0 text-stone-600">店名</dt>
                <dd className="text-stone-800">{SHOP_INFO.name}</dd>
              </div>
              <div className="flex gap-5 py-3">
                <dt className="w-24 shrink-0 text-stone-600">電話</dt>
                <dd>
                  <a href={PHONE_TEL} className="text-brown-600 underline underline-offset-2" data-cta="access-info">
                    {PHONE}
                  </a>
                </dd>
              </div>
              {INFO.map((row) => (
                <div key={row.label} className="flex gap-5 py-3">
                  <dt className="w-24 shrink-0 text-stone-600">{row.label}</dt>
                  <dd className="text-stone-800 leading-relaxed">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <figure>
            <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-sand-200">
              <Image
                src="/LINE_ALBUM_もみほぐしMARISA_260615_28.jpg"
                alt="白い平屋のお店の外観と、店の前の駐車スペース。道路沿いに「もみほぐし marisa」の看板"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
            <figcaption className="mt-3 text-xs text-stone-600">お店の外観。店の前にも駐車スペースがあります。</figcaption>
            <div className="mt-4 relative aspect-[16/9] overflow-hidden rounded-sm bg-sand-200">
              <Image
                src="/LINE_ALBUM_もみほぐしMARISA_260615_1.jpg"
                alt="お店の正面の外観。屋根の上に「もみほぐし marisa」の看板と、木の入口の扉"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
            <figcaption className="mt-3 text-xs text-stone-600">お店の正面。屋根の上の「もみほぐし marisa」の看板が目印です。</figcaption>
          </figure>
        </div>
      </section>

      {/* ===== Map ===== */}
      <section className="py-16 lg:py-20 bg-cream-100">
        <div className="max-w-5xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Map" ja="地図" />
          <div className="mt-6 w-full overflow-hidden rounded-sm border border-sand-200">
            <iframe
              src={SHOP_INFO.googleMapEmbedUrl}
              width="100%"
              height="380"
              style={{ border: 0 }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="もみほぐし・MARISA 君津店の地図（君津市杢師3-20-10）"
            />
          </div>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm" data-cta="access-map">
            <a href={SHOP_INFO.googleMapRouteUrl} target="_blank" rel="noopener noreferrer" className="text-brown-600 border-b border-brown-300 pb-px">
              今いる場所からの道順
            </a>
            <a href={SHOP_INFO.googleMapUrl} target="_blank" rel="noopener noreferrer" className="text-brown-600 border-b border-brown-300 pb-px">
              Googleマップで開く
            </a>
          </div>
        </div>
      </section>

      {/* ===== From station / IC ===== */}
      <section className="py-16 lg:py-20 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8 space-y-12">
          <div>
            <SectionHeader en="From Kimitsu Station" ja="君津駅から" />
            <p className="text-sm text-stone-700 leading-loose">
              JR内房線の君津駅からは約{DRIVE_FROM.kimitsuStation.km}km、車で{DRIVE_FROM.kimitsuStation.minutes}です。歩くと少し距離があるため、タクシーかバスが便利です。
              バスは、{SHOP_INFO.bus}。路線と時刻は、日東交通の案内でご確認ください。
            </p>
          </div>
          <div>
            <SectionHeader en="From Kimitsu IC" ja="君津ICから（館山自動車道）" />
            <p className="text-sm text-stone-700 leading-loose">
              館山自動車道の君津ICからは、車で{DRIVE_FROM.kimitsuIc.minutes}です。お仕事帰りや、少し離れた場所からのお出かけにも使いやすい距離です。
              カーナビには「{SHOP_INFO.address}」と入れてください。
            </p>
          </div>
          <div>
            <SectionHeader en="Parking" ja="駐車場" />
            <p className="text-sm text-stone-700 leading-loose">{SHOP_INFO.parkingDetail}</p>
            <p className="mt-3 text-sm">
              <Link href="/scene/parking" className="text-brown-600 border-b border-brown-300 pb-px">
                車で来る方へ（駐車場のご案内）
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* ===== Drive table ===== */}
      <section className="py-16 lg:py-20 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="By Car" ja="近くの駅・ICから車での目安" />
          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-sm bg-cream-50 border border-sand-200">
              <caption className="sr-only">近くの駅・ICからお店までの距離と、車での時間の目安</caption>
              <thead>
                <tr className="border-b border-sand-200 text-left text-stone-600">
                  <th scope="col" className="px-4 py-3 font-normal">出発する場所</th>
                  <th scope="col" className="px-4 py-3 font-normal">距離</th>
                  <th scope="col" className="px-4 py-3 font-normal">車で</th>
                </tr>
              </thead>
              <tbody>
                {DRIVE_ROWS.map((r) => (
                  <tr key={r.label} className="border-b border-sand-200 last:border-0">
                    <th scope="row" className="px-4 py-3 text-left font-normal text-stone-800">
                      {r.label}
                    </th>
                    <td className="px-4 py-3 text-stone-700">{r.km ? `約${r.km}km` : '—'}</td>
                    <td className="px-4 py-3 text-stone-700">{r.minutes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-stone-600 leading-relaxed">※ 経路計算による目安です。時間帯や道路の混み具合で前後します。</p>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <Link href="/area/kisarazu" className="text-brown-600 border-b border-brown-300 pb-px">
              木更津から
            </Link>
            <Link href="/area/futtsu" className="text-brown-600 border-b border-brown-300 pb-px">
              富津から
            </Link>
            <Link href="/area/sodegaura" className="text-brown-600 border-b border-brown-300 pb-px">
              袖ケ浦から
            </Link>
            <Link href="/area" className="text-brown-600 border-b border-brown-300 pb-px">
              近隣エリアからのご来店
            </Link>
          </div>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="py-16 lg:py-20 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="FAQ" ja="アクセスのよくある質問" />
          <dl className="mt-8 divide-y divide-sand-200 border-y border-sand-200">
            {FAQ.map((f) => (
              <div key={f.q} className="py-5">
                <dt className="font-medium text-stone-800">{f.q}</dt>
                <dd className="mt-2 text-sm text-stone-700 leading-relaxed">{f.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <BookingPanel cta="access-bottom" />
    </>
  )
}
