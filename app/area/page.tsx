import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import Breadcrumb from '@/components/ui/Breadcrumb'
import SectionHeader from '@/components/ui/SectionHeader'
import BookingPanel from '@/components/sections/BookingPanel'
import JsonLd from '@/components/seo/JsonLd'
import { faqSchema } from '@/lib/schema'
import { DRIVE_FROM, PHONE, PHONE_TEL, SHOP_INFO } from '@/lib/constants'

/*
 * 近隣エリアからのアクセス（一覧）。2026-12-16 に作り直した。
 * - 市町村ごとの薄いページ（君津・君津駅・君津IC・市原・館山・南房総・鴨川・安房・房総・千葉南部）は外し、
 *   ここ・/access・/ へ 308（data/redirects.json）。店の無い地域に店があるように見せない（誘導ページにしない）
 * - 距離・時間は DRIVE_FROM（経路計算の目安）。道路の名前は 2026-12-16 に経路で確かめたものだけを書く
 *   （君津駅から：県道159号 → 県道158号）
 */

const PATH = '/area'
const TITLE = '木更津・富津・袖ケ浦からのアクセス｜MARISA 君津店'
const DESCRIPTION = `君津市杢師の店舗まで、木更津駅から車で${DRIVE_FROM.kisarazuStation.minutes}、青堀駅から${DRIVE_FROM.aoboriStation.minutes}、袖ケ浦駅から${DRIVE_FROM.sodegauraStation.minutes}が目安です。無料駐車場あり。営業${SHOP_INFO.hours}。`

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ['君津 周辺 もみほぐし', '木更津 もみほぐし', '富津 もみほぐし', '袖ケ浦 もみほぐし', '君津IC リラクゼーション'],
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

type Drive = { label: string; km: number | null; minutes: string }
const driveText = (d: Drive) => `${d.km ? `約${d.km}km・` : ''}車で${d.minutes}`

const AREAS: { href: string; en: string; title: string; rows: Drive[]; note: string }[] = [
  {
    href: '/area/kisarazu',
    en: 'Kisarazu',
    title: '木更津方面から',
    rows: [DRIVE_FROM.kisarazuStation],
    note: '道順の一例と、仕事帰りに寄るときの予約の考え方。',
  },
  {
    href: '/area/futtsu',
    en: 'Futtsu',
    title: '富津方面（青堀・大貫）から',
    rows: [DRIVE_FROM.aoboriStation, DRIVE_FROM.futtsuCityHall, DRIVE_FROM.onukiStation],
    note: '青堀駅からの道順と、大貫方面からの時間の目安。',
  },
  {
    href: '/area/sodegaura',
    en: 'Sodegaura',
    title: '袖ケ浦方面から',
    rows: [DRIVE_FROM.sodegauraStation],
    note: 'カーナビの入れ方と、移動の時間を見込んだ予約。',
  },
]

const faqs = [
  {
    q: 'バスで行くこともできますか？',
    a: `${SHOP_INFO.bus}です。路線や時刻は、日東交通の案内でお確かめください。`,
  },
  {
    q: '市原・館山・南房総・鴨川方面からは、どのくらいかかりますか？',
    a: `館山自動車道の君津ICから約10分です（ICまでの時間は出発地によります）。カーナビには「${SHOP_INFO.address}」と入れてください。`,
  },
  {
    q: '近くまで来ましたが、店の場所がわかりません。',
    a: `${SHOP_INFO.landmark}場所や停め方がわからないときは、お電話（${PHONE}）でお知らせください。`,
  },
  {
    q: 'このページの距離と時間は、どうやって調べたものですか？',
    a: '2026年12月に、地図の経路計算で調べた目安です。道路の混み具合や通る道で前後するため、出発の前にカーナビやGoogleマップでもお確かめください。',
  },
]

const related = [
  { href: '/access', label: 'アクセス・駐車場', note: '地図と、駐車場の停め方' },
  { href: '/scene/parking', label: '車でお越しの方へ', note: '駐車場と、車での来店' },
  { href: '/scene/night', label: '夜遅くのご利用', note: `最終受付${SHOP_INFO.lastOrder}までの使い方` },
  { href: '/scene/same-day', label: '当日のご予約', note: '今日行きたいときの予約のしかた' },
  { href: '/first', label: '初めての方へ', note: '予約から帰るまでの流れ' },
  { href: '/menu', label: 'メニュー・料金', note: 'すべてのコースと料金' },
]

export default function AreaIndexPage() {
  return (
    <>
      <JsonLd data={faqSchema(faqs)} />

      {/* ===== ページの見出し ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: '近隣エリアから' }]} />
          <div className="mt-4">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">Area Access</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800 leading-snug">
              近隣エリアからお越しの方へ
            </h1>
            <p className="mt-4 text-stone-700 text-sm leading-loose max-w-2xl">
              {SHOP_INFO.name}の店舗は、{SHOP_INFO.address}にあります。木更津・富津・袖ケ浦方面から車でお越しの方へ、時間の目安と、着いてからの駐車場をまとめました。
            </p>
          </div>
          <dl className="mt-8 grid sm:grid-cols-3 gap-px bg-sand-200 border border-sand-200 max-w-3xl text-sm">
            <div className="bg-cream-50 p-4">
              <dt className="text-xs text-stone-600 mb-1">住所</dt>
              <dd className="text-stone-800">{SHOP_INFO.address}</dd>
            </div>
            <div className="bg-cream-50 p-4">
              <dt className="text-xs text-stone-600 mb-1">営業時間</dt>
              <dd className="text-stone-800">{SHOP_INFO.hours}</dd>
            </div>
            <div className="bg-cream-50 p-4">
              <dt className="text-xs text-stone-600 mb-1">駐車場</dt>
              <dd className="text-stone-800">{SHOP_INFO.parking}</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* ===== 方面ごとの目安 ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="By Area"
            ja="方面ごとの時間の目安"
            lead="距離と時間は、2026年12月に地図の経路計算で調べた目安です。道路の混み具合で前後します。"
          />
          <ul className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
            {AREAS.map((area) => (
              <li key={area.href}>
                <Link
                  href={area.href}
                  className="group flex h-full flex-col border border-sand-200 bg-cream-50 p-6 lg:p-7 hover:border-brown-300 transition-colors"
                >
                  <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-2">{area.en}</p>
                  <h3 className="text-lg font-light tracking-wide text-stone-800 group-hover:text-brown-500 transition-colors">
                    {area.title}
                  </h3>
                  <dl className="mt-4 space-y-2 text-sm">
                    {area.rows.map((r) => (
                      <div key={r.label} className="border-t border-sand-200 pt-2">
                        <dt className="text-xs text-stone-600">{r.label}から</dt>
                        <dd className="text-stone-800">{driveText(r)}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-4 text-xs text-stone-700 leading-relaxed">{area.note}</p>
                  <span className="mt-auto pt-5 text-xs tracking-widest text-brown-600">詳しく見る →</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ===== 君津市内から ===== */}
      <section className="py-16 lg:py-20 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Within Kimitsu" ja="君津市内から" />
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p>
              君津駅からは{driveText(DRIVE_FROM.kimitsuStation)}が目安です。道順の一例は、県道159号（君津大貫線）から県道158号（君津青堀線）へ進む道です。
            </p>
            <p>バスの場合は、{SHOP_INFO.bus}です。</p>
            <p>地図と駐車場の停め方は「アクセス・駐車場」に、お店全体のご案内はトップページにまとめています。</p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3 text-xs">
            <Link
              href="/access"
              className="border border-brown-400 text-brown-600 px-5 py-2.5 tracking-widest hover:bg-brown-500 hover:text-cream-50 transition-colors"
            >
              アクセス・駐車場を見る
            </Link>
            <Link
              href="/"
              className="border border-sand-300 bg-cream-50 text-stone-700 px-5 py-2.5 tracking-widest hover:border-brown-300 hover:text-brown-500 transition-colors"
            >
              お店のご案内（トップページ）
            </Link>
          </div>
        </div>
      </section>

      {/* ===== 遠方から ===== */}
      <section className="py-16 lg:py-20 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="From Farther Away" ja="市原・館山・南房総・鴨川方面から" />
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p>館山自動車道の君津ICから{DRIVE_FROM.kimitsuIc.minutes}です（ICまでの時間は出発地によります）。</p>
            <p>カーナビには、住所「{SHOP_INFO.address}」を入れてください。</p>
          </div>
        </div>
      </section>

      {/* ===== 出発の前に ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-5xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Before You Drive" ja="お車でお越しの前に" />
          <div className="mt-10 grid gap-10 md:grid-cols-[1fr_280px] md:items-start">
            <dl className="space-y-6 text-sm text-stone-700 leading-loose">
              <div>
                <dt className="font-medium text-stone-800 tracking-wide mb-1">カーナビ・地図</dt>
                <dd>
                  住所「{SHOP_INFO.address}」を入れてください。スマートフォンなら、Googleマップの経路案内も使えます。
                  <a
                    href={SHOP_INFO.googleMapRouteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 flex w-fit items-center border border-brown-400 text-brown-600 text-xs tracking-widest px-5 py-2.5 hover:bg-brown-500 hover:text-cream-50 transition-colors"
                  >
                    Googleマップで経路を見る
                  </a>
                </dd>
              </div>
              <div>
                <dt className="font-medium text-stone-800 tracking-wide mb-1">目印</dt>
                <dd>{SHOP_INFO.landmark}</dd>
              </div>
              <div>
                <dt className="font-medium text-stone-800 tracking-wide mb-1">駐車場</dt>
                <dd>{SHOP_INFO.parkingDetail}</dd>
              </div>
              <div>
                <dt className="font-medium text-stone-800 tracking-wide mb-1">受付の時間</dt>
                <dd>
                  営業は{SHOP_INFO.hours}です。最終受付の{SHOP_INFO.lastOrder}に間に合うよう、移動の時間を見込んでご予約ください。遅れそうなときは、
                  <a href={PHONE_TEL} className="text-brown-600 underline underline-offset-2">
                    お電話（{PHONE}）
                  </a>
                  でお知らせください。
                </dd>
              </div>
            </dl>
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

      {/* ===== よくある質問 ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="FAQ" ja="よくある質問" />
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

      <BookingPanel cta="area-bottom" />
    </>
  )
}
