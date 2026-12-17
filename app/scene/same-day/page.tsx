import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import Breadcrumb from '@/components/ui/Breadcrumb'
import SectionHeader from '@/components/ui/SectionHeader'
import ReserveButton from '@/components/ui/ReserveButton'
import TodayStatus from '@/components/ui/TodayStatus'
import CourseCards from '@/components/sections/CourseCards'
import BookingPanel from '@/components/sections/BookingPanel'
import JsonLd from '@/components/seo/JsonLd'
import { faqSchema } from '@/lib/schema'
import { BMERIT_URL, HPB_COUPON_URL, HPB_URL, PHONE, PHONE_TEL, SHOP_INFO } from '@/lib/constants'
import { COURSES, courseById } from '@/data/menu'

/*
 * 当日予約：今日の空き状況の確かめ方（公式WEB予約はコースを選んだあとの日時の画面・ホットペッパービューティー・電話）。
 * 空き状況はサイトでは取れないので、空いている・すぐ入れる、などは書かない
 */

const toMin = (t: string) => {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}
const hhmm = (min: number) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`

const CLOSE = toMin(SHOP_INFO.closeTime)
const LAST = toMin(SHOP_INFO.lastOrder)

const MAIN = COURSES.filter((c) => ['body', 'headset', 'footset', 'head', 'foot'].includes(c.category))
const longest = MAIN.reduce((a, c) => (c.slotMinutes > a.slotMinutes ? c : a))
const b45 = courseById('body-45')
const b70 = courseById('body-70')

export const metadata: Metadata = {
  title: '当日予約のしかた・空き状況の見かた｜MARISA 君津店',
  description: `当日のご予約も受け付けています。空き状況は、公式WEB予約（コースを選んだあとの日時の画面）・ホットペッパービューティー・お電話で確かめられます。最終受付${SHOP_INFO.lastOrder}。`,
  keywords: ['君津 もみほぐし 当日予約', '君津 リラクゼーション 当日', 'もみほぐし 空き状況 確認', '君津 ヘッドスパ 当日予約'],
  openGraph: {
    title: '当日予約のしかた・空き状況の見かた｜MARISA 君津店',
    description: `今日の空き状況は、公式WEB予約・ホットペッパービューティー・お電話で。最終受付${SHOP_INFO.lastOrder}。`,
    url: '/scene/same-day',
    siteName: SHOP_INFO.name,
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
    locale: 'ja_JP',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: '/scene/same-day' },
}

const FACTS = ['当日予約OK', `営業 ${SHOP_INFO.openTime}〜${SHOP_INFO.closeTime}`, `最終受付 ${SHOP_INFO.lastOrder}`]

const WAYS = [
  {
    no: '01',
    title: '公式WEB予約',
    body: [
      '開くと、はじめにコースを選ぶ画面になります。コースを選ぶと日時の画面に進み、その日の空いている時刻が出ます。',
      '時刻と担当の指名を選び、お名前・連絡先を入力して予約を確定します。鍼灸・美容鍼も、ここから予約できます。',
    ],
    href: BMERIT_URL,
    link: '公式WEB予約を開く',
    cta: 'same-day-official',
  },
  {
    no: '02',
    title: 'ホットペッパービューティー',
    body: [
      'お店のページから、空いている日時を選んで予約できます。もみほぐし・ヘッドケア・足つぼ・セットのコースが載っています。',
      'クーポンは、クーポンごとに条件が決まっています。鍼灸・美容鍼は載っていません。',
    ],
    href: HPB_URL,
    link: 'ホットペッパービューティーを開く',
    cta: 'same-day-hpb',
  },
  {
    no: '03',
    title: 'お電話',
    body: [
      `${PHONE}。日時とコースをお伝えいただければ、空きを確かめてご案内します。`,
      'ペアでのご予約は、あらかじめお電話で確認をお願いしています。',
    ],
    href: PHONE_TEL,
    link: `電話する（${PHONE}）`,
    cta: 'same-day-phone',
  },
]

const FAQS = [
  {
    q: '当日の何時までに予約すればいいですか？',
    a: `最終受付は${SHOP_INFO.lastOrder}です。閉店の${SHOP_INFO.closeTime}までに予約の枠が収まる時刻が目安なので、長いコースほど早めの開始になります（${longest.minutes}分のコースなら${hhmm(Math.min(LAST, CLOSE - longest.slotMinutes))}まで）。予約の画面に出ている時刻なら、その時刻で予約できます。`,
  },
  {
    q: '思い立って、すぐに行きたいときは？',
    a: '施術中は受付ができないことがあるため、来る前に、予約の画面でその日の空いている時刻を確かめてください。近い時刻が出ていれば、そのまま予約できます。画面の見方がわからないときは、お電話でお問い合わせください。',
  },
  {
    q: '希望の時刻が空いていないときは？',
    a: '空いている時刻は、コースの予約の枠の長さで変わります。枠の短いコースでも確かめてみてください。ホットペッパービューティーやお電話でも確かめられます。',
  },
  {
    q: '当日の予約でも、ホットペッパービューティーのクーポンは使えますか？',
    a: 'クーポンは、クーポンごとに使える条件が決まっています。当日の予約で使えるかどうかは、それぞれのクーポンの条件をご確認ください。',
  },
]

const RELATED = [
  { label: '予約方法の違い', href: '/reservation', desc: '公式WEB予約・ホットペッパービューティー・電話' },
  { label: '夜遅くに', href: '/scene/night', desc: 'コースごとの、何時までに始めればよいかの目安' },
  { label: '仕事帰りに', href: '/scene/after-work', desc: '着替え・駐車場・移動の前の予約のこと' },
  { label: 'ペア・ご夫婦・ご家族で', href: '/scene/pair', desc: '二人で受けるときの予約のしかた' },
  { label: '初めての方へ', href: '/first', desc: '受付からお会計までの流れ' },
  { label: 'メニュー・料金', href: '/menu', desc: 'すべてのコースと料金（税込）' },
]

export default function SceneSameDayPage() {
  return (
    <>
      <JsonLd data={faqSchema(FAQS)} />

      {/* ===== Hero ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: 'ご利用シーン', href: '/scene' }, { label: '当日予約したい' }]} />
          <div className="mt-4 max-w-2xl">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">Same Day</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800 leading-snug">
              今日受けたいときの、
              <br />
              空き状況の確かめ方
            </h1>
            <p className="mt-5 text-stone-700 text-sm leading-loose">
              当日のご予約も受け付けています。空いている時刻は、公式WEB予約・ホットペッパービューティー・お電話のどれでも確かめられます。
              手順と、当日に予約するときの目安をまとめました。
            </p>
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="お店の基本情報">
              {FACTS.map((f) => (
                <li key={f} className="text-xs tracking-wide text-brown-700 bg-cream-50 border border-sand-300 px-3 py-1.5">
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-5">
              <TodayStatus />
            </div>
            <div className="mt-6 flex flex-col sm:flex-row gap-3" data-cta="same-day-hero">
              <ReserveButton label="空き状況を見る・予約する" cta="same-day-hero" />
              <a
                href={PHONE_TEL}
                className="inline-flex items-center justify-center px-7 py-3.5 text-sm tracking-widest border border-brown-400 text-brown-600 hover:bg-cream-50 transition-colors"
              >
                電話する（{PHONE}）
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* ===== 3つの方法 ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-5xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="How to Check"
            ja="空き状況を確かめる3つの方法"
            lead="空き状況は、サイトのこのページでは表示していません。予約の画面か、お電話でお確かめください。"
          />
          <ol className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-5">
            {WAYS.map((w) => (
              <li key={w.no} className="flex flex-col border border-sand-200 bg-cream-50 p-6 lg:p-7" data-cta={w.cta}>
                <p className="font-en text-2xl font-light text-brown-500" aria-hidden="true">
                  {w.no}
                </p>
                <h3 className="mt-2 text-base font-medium text-stone-800 tracking-wide">{w.title}</h3>
                <div className="mt-3 space-y-2 text-sm text-stone-700 leading-relaxed">
                  {w.body.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
                <div className="mt-auto pt-5">
                  {w.href.startsWith('tel:') ? (
                    <a href={w.href} className="text-sm text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500">
                      {w.link}
                    </a>
                  ) : (
                    <a
                      href={w.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500"
                    >
                      {w.link}
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-xs text-stone-600 leading-relaxed">
            公式WEB予約は、コースを選ぶ前の画面に開きます（コースを選んだ状態で開くリンクはありません）。
            ホットペッパービューティーのクーポンの一覧は
            <a href={HPB_COUPON_URL} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-brown-500">
              こちら
            </a>
            。
          </p>
        </div>
      </section>

      {/* ===== 当日に予約するときの目安 ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-6xl mx-auto px-5 lg:px-8 grid lg:grid-cols-[1.2fr_1fr] gap-10 lg:gap-14 items-start">
          <div>
            <SectionHeader en="Good to Know" ja="当日に予約するときの目安" />
            <div className="mt-8 space-y-5">
              <div className="border border-sand-200 bg-cream-50 p-6">
                <h3 className="text-base font-medium text-stone-800 mb-2 tracking-wide">受付は{SHOP_INFO.lastOrder}まで</h3>
                <p className="text-sm text-stone-700 leading-loose">
                  閉店の{SHOP_INFO.closeTime}までに予約の枠が収まるよう、遅い時間ほど選べるコースが限られます。
                  たとえば{b70.name}は、予約の枠が約{b70.slotMinutes}分です。
                </p>
                <p className="mt-2 text-sm">
                  <Link href="/scene/night" className="text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500">
                    コースごとの開始の目安（夜遅くに）
                  </Link>
                </p>
              </div>
              <div className="border border-sand-200 bg-cream-50 p-6">
                <h3 className="text-base font-medium text-stone-800 mb-2 tracking-wide">選べる時刻は、コースで変わる</h3>
                <p className="text-sm text-stone-700 leading-loose">
                  空いている時刻は、予約の枠の長さで変わります。希望の時刻が出ないときは、枠の短いコースでも確かめてみてください。
                  {b45.name}の予約の枠は約{b45.slotMinutes}分です。
                </p>
              </div>
              <div className="border border-sand-200 bg-cream-50 p-6">
                <h3 className="text-base font-medium text-stone-800 mb-2 tracking-wide">定休日と年末年始</h3>
                <p className="text-sm text-stone-700 leading-loose">{SHOP_INFO.closedDays}</p>
              </div>
            </div>
          </div>
          <figure className="lg:mt-16">
            <div className="relative aspect-[3/2] overflow-hidden">
              <Image
                src="/LINE_ALBUM_もみほぐしMARISA_260615_17.jpg"
                alt="受付のカウンター席と、カーテンを開けた施術ベッドがある店内"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
            </div>
            <figcaption className="mt-2 text-xs text-stone-600">受付のカウンターと施術ベッド。</figcaption>
          </figure>
        </div>
      </section>

      {/* ===== コース ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="Courses"
            ja="コースの例と、予約の枠の長さ"
            lead="カードには、予約の枠の長さも書いています。使える時間に合わせて選んでください。料金は税込です。"
          />
          <div className="mt-10">
            <CourseCards ids={['body-45', 'body-70', 'headset-60']} cta="same-day-courses" />
          </div>
          <p className="mt-8 max-w-3xl text-sm text-stone-700 leading-relaxed">
            ほかのコースは
            <Link href="/menu" className="text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500">
              メニュー・料金
            </Link>
            に、時間の選び方は
            <Link href="/guide/course-selection" className="text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500">
              コースの選び方
            </Link>
            にまとめています。
          </p>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="FAQ" ja="当日予約についてのご質問" />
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

      <BookingPanel cta="same-day-bottom" />
    </>
  )
}
