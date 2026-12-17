import type { Metadata } from 'next'
import Link from 'next/link'
import Breadcrumb from '@/components/ui/Breadcrumb'
import SectionHeader from '@/components/ui/SectionHeader'
import ReserveButton from '@/components/ui/ReserveButton'
import BookingPanel from '@/components/sections/BookingPanel'
import { PHONE, PHONE_TEL, SHOP_INFO } from '@/lib/constants'
import { courseById } from '@/data/menu'

/*
 * ご利用シーンの入口：11の場面のページへの道案内と、どの場面にも共通するお店の事実。
 * 一言の説明は、lib/constants.ts と data/menu.ts の値から作る（時刻・台数・分数を直書きしない）
 */

const b100 = courseById('body-100')
const b120 = courseById('body-120')
const head15 = courseById('head-15')

export const metadata: Metadata = {
  title: 'ご利用シーンから選ぶ｜MARISA 君津店',
  description: `仕事帰り・夜遅く・当日予約・車・ペア・男性・女性・休日・眠る前・シニア・気分を切り替えたい日。11の場面ごとに、時間の目安・コース・予約のしかたをまとめました。営業${SHOP_INFO.hours}。`,
  keywords: ['君津 もみほぐし 利用シーン', '君津 もみほぐし 仕事帰り', '君津 もみほぐし 夜遅く', '君津 もみほぐし 当日予約', '君津 もみほぐし ペア'],
  openGraph: {
    title: 'ご利用シーンから選ぶ｜MARISA 君津店',
    description: '仕事帰り・夜遅く・当日予約・車・ペアなど、11の場面ごとの時間の目安・コース・予約のしかた。',
    url: '/scene',
    siteName: SHOP_INFO.name,
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
    locale: 'ja_JP',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: '/scene' },
}

const FACTS = [
  `営業 ${SHOP_INFO.openTime}〜${SHOP_INFO.closeTime}`,
  `最終受付 ${SHOP_INFO.lastOrder}`,
  '当日予約OK',
  '無料駐車場',
  `ベッド${SHOP_INFO.beds}台`,
]

type Scene = { href: string; label: string; desc: string }

const GROUPS: { en: string; ja: string; lead: string; items: Scene[] }[] = [
  {
    en: 'When',
    ja: 'いつ来るか',
    lead: '来る時間によって、選びやすいコースや予約のしかたが変わります。',
    items: [
      { href: '/scene/after-work', label: '仕事帰りに', desc: `最終受付は${SHOP_INFO.lastOrder}。コースごとの、終わる時間の目安` },
      { href: '/scene/night', label: '夜遅くに', desc: `閉店は${SHOP_INFO.closeTime}。遅い時間に受けられるコースの目安` },
      { href: '/scene/same-day', label: '当日予約したい', desc: '今日の空き状況を確かめる3つの方法' },
      { href: '/scene/holiday', label: '休日にゆっくり', desc: `計${b100.minutes}分・${b120.minutes}分など、長めのコースと一日の予定` },
      { href: '/scene/before-sleep', label: '眠る前のひとときに', desc: '遅い時間に始めやすい、短めのコース' },
      { href: '/scene/stress', label: '気分を切り替えたい日に', desc: `${head15.name}から、自分のための時間を` },
    ],
  },
  {
    en: 'How',
    ja: 'どうやって・だれと来るか',
    lead: '車での来かたと、二人以上で同じ時間に受けたいときの予約のしかたです。',
    items: [
      { href: '/scene/parking', label: '車で来る', desc: '無料駐車場は店舗前と店舗裏に。各方面からの距離の目安' },
      { href: '/scene/pair', label: 'ペア・ご夫婦・ご家族で', desc: `ベッドは${SHOP_INFO.beds}台。ペアのご予約は、あらかじめお電話で` },
    ],
  },
  {
    en: 'Who',
    ja: '受ける方に合わせて',
    lead: '服装・強さの伝え方・受ける前のお願いなど、受ける方ごとの案内です。',
    items: [
      { href: '/scene/men', label: '男性の方', desc: '服装・強さの伝え方・コースの選び方' },
      { href: '/scene/ladies', label: '女性の方', desc: '女性スタッフ在籍・着替えあり。夜に一人で来るときのこと' },
      { href: '/scene/seniors', label: 'シニアの方', desc: '強さの調整と、受ける前のお願い' },
    ],
  },
]

const OTHER_WAYS: Scene[] = [
  { href: '/symptom', label: '部位・場面から選ぶ', desc: '肩・首まわりや、デスクワーク・運転のあとなど' },
  { href: '/menu', label: 'メニュー・料金', desc: 'すべてのコースと料金' },
  { href: '/guide/course-selection', label: 'コースの選び方', desc: '時間・部位・セットで選ぶ' },
  { href: '/first', label: '初めての方へ', desc: '受付からお会計までの流れ' },
]

const SHOP_FACTS = [
  { label: '営業時間', value: SHOP_INFO.hours },
  { label: '定休日', value: SHOP_INFO.closedDays },
  { label: '駐車場', value: SHOP_INFO.parking },
  { label: 'お支払い', value: SHOP_INFO.payment.join('・') },
  { label: 'ご予約', value: `公式WEB予約・お電話（${PHONE}）・ホットペッパービューティー。鍼灸・美容鍼は、公式WEB予約とお電話のみです。` },
]

export default function ScenePage() {
  return (
    <>
      {/* ===== Hero ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: 'ご利用シーン' }]} />
          <div className="mt-4 max-w-2xl">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">Scenes</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800 leading-snug">ご利用シーンから選ぶ</h1>
            <p className="mt-5 text-stone-700 text-sm leading-loose">
              来る時間、来かた、受ける方に合わせて、11の場面ごとのページをつくりました。
              それぞれに、時間の目安・選びやすいコース・予約のしかたをまとめています。
            </p>
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="お店の基本情報">
              {FACTS.map((f) => (
                <li key={f} className="text-xs tracking-wide text-brown-700 bg-cream-50 border border-sand-300 px-3 py-1.5">
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-col sm:flex-row gap-3" data-cta="scene-hero">
              <ReserveButton label="空き状況を見る・予約する" cta="scene-hero" />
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

      {/* ===== 場面の一覧 ===== */}
      {GROUPS.map((g, gi) => (
        <section key={g.en} className={`py-14 lg:py-20 ${gi % 2 === 0 ? 'bg-cream-50' : 'bg-sand-100'}`}>
          <div className="max-w-5xl mx-auto px-5 lg:px-8">
            <SectionHeader en={g.en} ja={g.ja} lead={g.lead} />
            <ul className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {g.items.map((s) => (
                <li key={s.href}>
                  <Link
                    href={s.href}
                    className="group flex h-full flex-col border border-sand-200 bg-cream-50 p-6 hover:border-brown-300 transition-colors"
                  >
                    <span className="text-base font-medium text-stone-800 tracking-wide group-hover:text-brown-500">{s.label}</span>
                    <span className="mt-2 text-sm text-stone-700 leading-relaxed">{s.desc}</span>
                    <span className="mt-auto pt-4 text-xs tracking-widest text-brown-600" aria-hidden="true">
                      くわしく見る →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      {/* ===== ほかの選び方 ===== */}
      <section className="py-14 lg:py-20 bg-sand-100">
        <div className="max-w-5xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Other Ways" ja="ほかの選び方" />
          <ul className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {OTHER_WAYS.map((l) => (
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

      {/* ===== どの場面にも共通すること ===== */}
      <section className="py-14 lg:py-20 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Shop Info" ja="どの場面にも共通すること" />
          <dl className="mt-8 divide-y divide-sand-200 border-y border-sand-200">
            {SHOP_FACTS.map((f) => (
              <div key={f.label} className="py-4 sm:grid sm:grid-cols-[7rem_1fr] sm:gap-6">
                <dt className="text-sm font-medium text-stone-800">{f.label}</dt>
                <dd className="mt-1 sm:mt-0 text-sm text-stone-700 leading-relaxed">{f.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-sm text-stone-700 leading-relaxed">
            ペアでのご予約は、あらかじめお電話で確認をお願いしています。くわしくは
            <Link href="/scene/pair" className="text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500">
              ペア・ご夫婦・ご家族で
            </Link>
            のページへ。
          </p>
        </div>
      </section>

      <BookingPanel cta="scene-bottom" />
    </>
  )
}
