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
import { PHONE, PHONE_TEL, SHOP_INFO } from '@/lib/constants'
import { courseById } from '@/data/menu'

/*
 * 眠る前のひととき：遅い時間に始められるコースの目安、施術のあいだの過ごし方、帰り道と帰ってから。
 * 眠りについての約束（よく眠れる・寝つき・睡眠の質 など）は書かない。来る時間帯の案内として書く
 */

const toMin = (t: string) => {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}
const hhmm = (min: number) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`

const CLOSE = toMin(SHOP_INFO.closeTime)
const LAST = toMin(SHOP_INFO.lastOrder)
const latestStart = (slot: number) => Math.min(LAST, CLOSE - slot)

const head15 = courseById('head-15')
const head30 = courseById('head-30')
const b45 = courseById('body-45')
const hs60 = courseById('headset-60')

const LATE_IDS = ['head-15', 'head-30', 'body-45', 'foot-30', 'headset-60', 'body-70']

export const metadata: Metadata = {
  title: '眠る前のひとときに｜MARISA 君津店',
  description: `一日の終わりに、横になって過ごす時間を。営業${SHOP_INFO.hours}。遅い時間に始められるコースの目安と、受けたあとの帰り道・帰ってからの過ごし方をまとめました。`,
  keywords: ['君津 もみほぐし 寝る前', '君津 ヘッドスパ 夜', '君津 もみほぐし 夜遅く', '寝る前 ヘッドケア'],
  openGraph: {
    title: '眠る前のひとときに｜MARISA 君津店',
    description: '遅い時間に始められるコースの目安と、受けたあとの帰り道のこと。',
    url: '/scene/before-sleep',
    siteName: SHOP_INFO.name,
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
    locale: 'ja_JP',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: '/scene/before-sleep' },
}

const FACTS = [`最終受付 ${SHOP_INFO.lastOrder}`, `閉店 ${SHOP_INFO.closeTime}`, '着替えあり', '当日予約OK', '無料駐車場']

const DURING = [
  {
    title: '話さずに過ごしても',
    body: '施術のあいだは、話さずに過ごしてもかまいません。強さと、ほぐしてほしい部位だけ、はじめにお伝えください。',
  },
  {
    title: '頭のケアは、髪を濡らさずに',
    body: 'ヘッドケアは、髪を濡らさないドライのケアです。受けたあとに、髪を乾かす時間はいりません。',
  },
  {
    title: '服装は、そのままで',
    body: '施術用の着替えは、お店に用意しています。仕事の服でも、くつろいだ服でも、そのままお越しください。',
  },
]

const FAQS = [
  {
    q: '眠る前の時間なら、どのコースが選びやすいですか？',
    a: `遅い時間でも始めやすいのは、予約の枠が短いコースです。${head30.name}と${b45.name}は${hhmm(latestStart(Math.max(head30.slotMinutes, b45.slotMinutes)))}まで、${hs60.name}は${hhmm(latestStart(hs60.slotMinutes))}までの開始が目安です。`,
  },
  {
    q: '頭のケアだけを、短い時間で受けられますか？',
    a: `受けられます。ヘッドケアは単体で${head15.minutes}分と${head30.minutes}分があり、予約の枠は約${head15.slotMinutes}分と約${head30.slotMinutes}分です。どちらも、最終受付の${SHOP_INFO.lastOrder}までに始められる長さです。`,
  },
  {
    q: '受けたあと、そのまま帰って休めますか？',
    a: '着替えてお帰りいただけます。予約の枠には、着替えの時間も入っています。車でお帰りのときは、すぐに出発せず、少し休んでから運転してください。',
  },
]

const RELATED = [
  { label: '夜遅くに', href: '/scene/night', desc: 'すべてのコースの、開始の時刻の目安' },
  { label: '仕事帰りに', href: '/scene/after-work', desc: 'コースごとの、終わる時間の目安' },
  { label: 'ヘッドケア', href: '/menu/head', desc: '髪を濡らさないドライの頭のケア' },
  { label: 'ヘッドケアのガイド', href: '/guide/head-care', desc: '受ける前に知っておきたいこと' },
  { label: '施術のあとの過ごし方', href: '/guide/after-care', desc: '入浴やお酒など、その日の過ごし方' },
  { label: '気分を切り替えたい日に', href: '/scene/stress', desc: '短い時間でも、自分のための時間を' },
]

const linkCls = 'text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500'

export default function SceneBeforeSleepPage() {
  return (
    <>
      <JsonLd data={faqSchema(FAQS)} />

      {/* ===== Hero ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: 'ご利用シーン', href: '/scene' }, { label: '眠る前のひとときに' }]} />
          <div className="mt-4 max-w-2xl">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">Before Sleep</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800 leading-snug">
              一日の終わり、
              <br />
              眠る前のひとときに
            </h1>
            <p className="mt-5 text-stone-700 text-sm leading-loose">
              用事をすませたあと、眠る前に少しだけ、横になって過ごす時間を。営業は{SHOP_INFO.hours}です。
              遅い時間に始められるコースの目安と、受けたあとの帰り道のことをまとめました。
            </p>
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="お店の基本情報">
              {FACTS.map((f) => (
                <li key={f} className="text-xs tracking-wide text-brown-700 bg-cream-50 border border-sand-300 px-3 py-1.5">
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-col sm:flex-row gap-3" data-cta="before-sleep-hero">
              <ReserveButton label="空き状況を見る・予約する" cta="before-sleep-hero" />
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

      {/* ===== 遅い時間に始めるなら ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="Late Evening"
            ja="遅い時間に始めるなら"
            lead={`閉店の${SHOP_INFO.closeTime}までに、予約の枠が収まる時刻が開始の目安です。最終受付は${SHOP_INFO.lastOrder}です。`}
          />
          <table className="mt-8 w-full text-sm border-t border-sand-200">
            <caption className="sr-only">コースごとの予約の枠と、開始の時刻の目安</caption>
            <thead>
              <tr className="border-b border-sand-200 text-xs text-stone-600">
                <th scope="col" className="py-3 pr-3 text-left font-normal">コース</th>
                <th scope="col" className="py-3 pr-3 text-left font-normal whitespace-nowrap">予約の枠</th>
                <th scope="col" className="py-3 text-left font-normal whitespace-nowrap">開始の目安</th>
              </tr>
            </thead>
            <tbody>
              {LATE_IDS.map((id) => {
                const c = courseById(id)
                return (
                  <tr key={id} className="border-b border-sand-200 align-top">
                    <th scope="row" className="py-3 pr-3 text-left font-medium text-stone-800">
                      {c.name}
                    </th>
                    <td className="py-3 pr-3 text-stone-700 whitespace-nowrap">約{c.slotMinutes}分</td>
                    <td className="py-3 text-stone-700 whitespace-nowrap">{hhmm(latestStart(c.slotMinutes))}まで</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <p className="mt-6 text-sm text-stone-700 leading-relaxed">
            表は計算の目安です。実際に選べる時刻は、予約の画面でご確認ください。長めのコースの目安は、
            <Link href="/scene/night" className={linkCls}>
              「夜遅くに」のページ
            </Link>
            にまとめています。
          </p>
        </div>
      </section>

      {/* ===== 施術のあいだ ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-6xl mx-auto px-5 lg:px-8 grid lg:grid-cols-[1.2fr_1fr] gap-10 lg:gap-14 items-start">
          <div>
            <SectionHeader en="Your Time" ja="施術のあいだは、自分のペースで" />
            <div className="mt-8 space-y-4">
              {DURING.map((d) => (
                <div key={d.title} className="border border-sand-200 bg-cream-50 p-6">
                  <h3 className="text-base font-medium text-stone-800 mb-2 tracking-wide">{d.title}</h3>
                  <p className="text-sm text-stone-700 leading-loose">{d.body}</p>
                </div>
              ))}
            </div>
          </div>
          <figure className="lg:mt-16">
            <div className="relative aspect-[3/2] overflow-hidden">
              <Image
                src="/LINE_ALBUM_もみほぐしMARISA_260615_4.jpg"
                alt="あたたかい色の明かりの壁ぎわに、ドライフラワーと小さな飾り棚"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
            </div>
          </figure>
        </div>
      </section>

      {/* ===== コース ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="Courses"
            ja="眠る前の時間に選びやすいコース"
            lead="遅い時間でも始めやすい、予約の枠が短めのコースです。料金は税込です。"
          />
          <div className="mt-10">
            <CourseCards ids={['head-30', 'body-45', 'headset-60']} cta="before-sleep-courses" />
          </div>
          <dl className="mt-12 max-w-3xl divide-y divide-sand-200 border-y border-sand-200">
            <div className="py-4 sm:grid sm:grid-cols-[11rem_1fr] sm:gap-6">
              <dt className="text-sm font-medium text-stone-800">頭のケアだけ</dt>
              <dd className="mt-1 sm:mt-0 text-sm text-stone-700 leading-relaxed">
                {head30.name}。もっと短くしたい日は、{head15.name}もあります。
              </dd>
            </div>
            <div className="py-4 sm:grid sm:grid-cols-[11rem_1fr] sm:gap-6">
              <dt className="text-sm font-medium text-stone-800">首・肩・背中・腰を</dt>
              <dd className="mt-1 sm:mt-0 text-sm text-stone-700 leading-relaxed">
                {b45.name}。予約の枠は約{b45.slotMinutes}分です。
              </dd>
            </div>
            <div className="py-4 sm:grid sm:grid-cols-[11rem_1fr] sm:gap-6">
              <dt className="text-sm font-medium text-stone-800">頭も、肩まわりも</dt>
              <dd className="mt-1 sm:mt-0 text-sm text-stone-700 leading-relaxed">
                {hs60.name}。{hs60.breakdown}です。
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* ===== 帰り道と、帰ってから ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Going Home" ja="帰り道と、帰ってから" />
          <div className="mt-8 space-y-5 text-sm text-stone-700 leading-loose">
            <p>
              受けたあとは、急に立ち上がらず、ゆっくり体を起こしてください。ドリンクのサービスがあるので、ひと息ついてからお帰りください。
            </p>
            <p>
              車でお帰りのときは、すぐに出発せず、少し休んでから運転してください。眠気があるときは、無理に運転しないでください。
            </p>
            <p>
              帰ってからは、予定を詰めこまずに過ごすのがおすすめです。入浴やお酒のことは、
              <Link href="/guide/after-care" className={linkCls}>
                施術のあとの過ごし方
              </Link>
              にまとめています。
            </p>
          </div>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="FAQ" ja="眠る前の来店についてのご質問" />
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
      <section className="py-16 lg:py-20 bg-sand-100">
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

      <BookingPanel cta="before-sleep-bottom" />
    </>
  )
}
