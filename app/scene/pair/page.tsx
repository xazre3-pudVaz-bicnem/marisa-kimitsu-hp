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
import { COURSES, courseById, type Course } from '@/data/menu'

/*
 * ペア・ご夫婦・ご家族・ご友人と（/scene/friends・/scene/birthday・/scene/gift はここへ転送）。
 * ベッドは3台。ペアの予約は、あらかじめ確認の電話を（ホットペッパービューティーの掲載）。
 * ギフト券・回数券は確かめられないので書かない（誕生日・記念日は「一緒に来る」使い方だけ）
 */

// 予約の枠の長さが同じコースどうし（同じ時間に始めると、同じころに終わる）
const BY_SLOT: [number, Course[]][] = (() => {
  const map = new Map<number, Course[]>()
  for (const c of COURSES.filter((x) => ['body', 'headset', 'footset', 'head', 'foot'].includes(x.category))) {
    map.set(c.slotMinutes, [...(map.get(c.slotMinutes) ?? []), c])
  }
  return [...map.entries()].filter(([, list]) => list.length > 1).sort((a, b) => a[0] - b[0])
})()

const b70 = courseById('body-70')
const b100 = courseById('body-100')
const hs60 = courseById('headset-60')

const PAIR_IDS = ['body-70', 'headset-60', 'footset-60']
const pairSlots = new Set(PAIR_IDS.map((id) => courseById(id).slotMinutes))
const pairSameSlot = pairSlots.size === 1

export const metadata: Metadata = {
  title: 'ペア・ご夫婦・ご家族でもみほぐし｜MARISA 君津店',
  description: `ベッドは${SHOP_INFO.beds}台。ご夫婦・ご家族・ご友人と同じ時間に受けたいときは、ご予約の前にお電話で確認をお願いしています。コースは一人ずつ選べます。終わる時間をそろえる選び方も。`,
  keywords: ['君津 もみほぐし ペア', '君津 もみほぐし 夫婦', '君津 リラクゼーション 2人', '君津 ヘッドスパ ペア'],
  openGraph: {
    title: 'ペア・ご夫婦・ご家族でもみほぐし｜MARISA 君津店',
    description: `ベッド${SHOP_INFO.beds}台。ペアのご予約は事前にお電話で。コースは一人ずつ選べます。`,
    url: '/scene/pair',
    siteName: SHOP_INFO.name,
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
    locale: 'ja_JP',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: '/scene/pair' },
}

const FACTS = [`ベッド${SHOP_INFO.beds}台`, 'ペアのご予約は事前にお電話で', 'コースは一人ずつ選べる', '無料駐車場']

const STEPS = [
  {
    title: 'お電話で、日時・人数・コースを伝える',
    body: 'ペアでのご予約は、あらかじめお電話で確認をお願いしています。ご希望の日にちと時間、人数、それぞれのコースをお伝えください。',
  },
  {
    title: '同じ時間に受けられるかを確かめる',
    body: 'その日の予約の状況を確かめて、同じ時間に受けられるかをお伝えします。難しいときは、ほかの時間をご相談ください。',
  },
  {
    title: '当日は、それぞれの希望を受付で',
    body: 'ほぐしてほしい部位や強さは、お一人ずつ受付でお伝えください。着替えはお店に用意しています。',
  },
]

const ex = BY_SLOT.find(([slot]) => slot === b70.slotMinutes)?.[1] ?? [b70]

const FAQS = [
  {
    q: 'ペアの予約は、どう入れればいいですか？',
    a: `ペアでのご予約は、あらかじめお電話（${PHONE}）で確認をお願いしています。ご希望の日時と人数、それぞれのコースをお伝えください。ベッドは${SHOP_INFO.beds}台で、同じ時間に受けられるかは、その日の予約の状況によります。`,
  },
  {
    q: '二人で違うコースを選んでもいいですか？',
    a: `はい。コースはお一人ずつ選べます。終わる時間をそろえたいときは、予約の枠が同じ長さのコースどうしを選んでください。${
      ex.length > 1 ? `たとえば「${ex[0].name}」と「${ex[1].name}」は、どちらも約${ex[0].slotMinutes}分です。` : ''
    }`,
  },
  {
    q: '誕生日や記念日に、二人で行きたいのですが。',
    a: 'ご予約の流れは、ふだんのペアのご予約と同じです。日にちが決まったら早めにお電話いただくと、時間の候補を広くとれます。終わる時間をそろえたいときは、予約の枠が同じ長さのコースを選んでください。',
  },
  {
    q: `${SHOP_INFO.beds}人で行くこともできますか？`,
    a: `ベッドは${SHOP_INFO.beds}台です。${SHOP_INFO.beds}人で同じ時間をご希望のときも、まずお電話でご相談ください。`,
  },
]

const RELATED = [
  { label: '休日にゆっくり', href: '/scene/holiday', desc: '100分・120分など長めのコースと、土日の予約' },
  { label: 'セットコース', href: '/menu/set', desc: 'もみほぐしにヘッドケアや足つぼを組み合わせる' },
  { label: '店内・設備', href: '/salon', desc: `ベッド${SHOP_INFO.beds}台の店内のようす` },
  { label: '当日予約したい', href: '/scene/same-day', desc: '今日の空き状況を確かめる3つの方法' },
  { label: '予約方法の違い', href: '/reservation', desc: '公式WEB予約・ホットペッパービューティー・電話' },
  { label: 'コースの選び方', href: '/guide/course-selection', desc: '時間と、ほぐしたい部位で選ぶ' },
]

const linkCls = 'text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500'

export default function ScenePairPage() {
  return (
    <>
      <JsonLd data={faqSchema(FAQS)} />

      {/* ===== Hero ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: 'ご利用シーン', href: '/scene' }, { label: 'ペア・ご夫婦・ご家族で' }]} />
          <div className="mt-4 max-w-2xl">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">Pair</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800 leading-snug">
              ペア・ご夫婦・ご家族で。
              <br />
              ベッドは{SHOP_INFO.beds}台あります
            </h1>
            <p className="mt-5 text-stone-700 text-sm leading-loose">
              ご夫婦やご家族、ご友人と、同じ時間に受けることができます。ペアでのご予約は、あらかじめお電話で確認をお願いしています。
              コースは一人ずつ、別々に選べます。
            </p>
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="ペアでのご利用について">
              {FACTS.map((f) => (
                <li key={f} className="text-xs tracking-wide text-brown-700 bg-cream-50 border border-sand-300 px-3 py-1.5">
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-col sm:flex-row gap-3" data-cta="pair-hero">
              <ReserveButton label="空き状況を見る・予約する" cta="pair-hero" />
              <a
                href={PHONE_TEL}
                className="inline-flex items-center justify-center px-7 py-3.5 text-sm tracking-widest border border-brown-400 text-brown-600 hover:bg-cream-50 transition-colors"
              >
                ペアの予約を電話で確認（{PHONE}）
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* ===== 二人で予約するときの手順 ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="How to Book" ja="二人で予約するときの手順" />
          <ol className="mt-8 space-y-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-5 border border-sand-200 bg-cream-50 p-6">
                <span className="font-en text-2xl font-light text-brown-500 leading-none shrink-0 w-8" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="text-base font-medium text-stone-800 tracking-wide">{s.title}</h3>
                  <p className="mt-2 text-sm text-stone-700 leading-loose">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-sm text-stone-700 leading-relaxed" data-cta="pair-steps">
            ペアのご予約の確認：
            <a href={PHONE_TEL} className={linkCls}>
              {PHONE}
            </a>
          </p>
        </div>
      </section>

      {/* ===== コースは一人ずつ ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="Two Courses"
            ja="コースは一人ずつ選べます"
            lead="終わる時間をそろえたいときは、予約の枠が同じ長さのコースどうしを選んでください。"
          />
          <table className="mt-8 w-full text-sm border-t border-sand-300">
            <caption className="sr-only">予約の枠が同じ長さのコース</caption>
            <thead>
              <tr className="border-b border-sand-300 text-xs text-stone-600">
                <th scope="col" className="py-3 pr-4 text-left font-normal whitespace-nowrap">予約の枠</th>
                <th scope="col" className="py-3 text-left font-normal">同じ長さのコース</th>
              </tr>
            </thead>
            <tbody>
              {BY_SLOT.map(([slot, list]) => (
                <tr key={slot} className="border-b border-sand-300 align-top">
                  <th scope="row" className="py-4 pr-4 text-left whitespace-nowrap">
                    <span className="font-en text-xl text-brown-600">約{slot}分</span>
                  </th>
                  <td className="py-4">
                    <ul className="space-y-1 text-stone-700">
                      {list.map((c) => (
                        <li key={c.id}>{c.name}</li>
                      ))}
                    </ul>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-6 text-sm text-stone-700 leading-loose">
            枠の長さが違うと、終わる時間もずれます。たとえば「{b70.name}」と「{b100.name}」なら、約
            {b100.slotMinutes - b70.slotMinutes}分の差です。お一人が先に終わったときの過ごし方は、予約のときにご相談ください。
          </p>
        </div>
      </section>

      {/* ===== 誕生日・記念日・ご家族と ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-6xl mx-auto px-5 lg:px-8 grid lg:grid-cols-[1.2fr_1fr] gap-10 lg:gap-14 items-start">
          <div>
            <SectionHeader en="Together" ja="誕生日や記念日、ご家族と" />
            <div className="mt-8 space-y-5">
              <div className="border border-sand-200 bg-cream-50 p-6">
                <h3 className="text-base font-medium text-stone-800 mb-2 tracking-wide">誕生日や記念日に</h3>
                <p className="text-sm text-stone-700 leading-loose">
                  誕生日や記念日に、二人で同じ時間に受けに来る。そんな使い方もできます。
                  日にちが決まったら、早めにお電話で日時とコースを決めておくと、当日は受けるだけです。
                </p>
              </div>
              <div className="border border-sand-200 bg-cream-50 p-6">
                <h3 className="text-base font-medium text-stone-800 mb-2 tracking-wide">ご夫婦・親子で</h3>
                <p className="text-sm text-stone-700 leading-loose">
                  好みの強さや、ほぐしてほしい部位は人それぞれです。一人はもみほぐし、もう一人は頭のケアが入ったヘッドセット、という選び方もできます。
                </p>
              </div>
              <div className="border border-sand-200 bg-cream-50 p-6">
                <h3 className="text-base font-medium text-stone-800 mb-2 tracking-wide">ご友人と</h3>
                <p className="text-sm text-stone-700 leading-loose">
                  予定を合わせて、同じ日に。{SHOP_INFO.beds}人で同じ時間をご希望のときも、まずお電話でご相談ください。
                </p>
              </div>
            </div>
          </div>
          <figure className="lg:mt-16">
            <div className="relative aspect-[3/2] overflow-hidden">
              <Image
                src="/LINE_ALBUM_もみほぐしMARISA_260615_2.jpg"
                alt="白いカーテンで仕切られた施術のスペースが並ぶ店内"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
            </div>
            <figcaption className="mt-2 text-xs text-stone-600">
              店内。ベッドは{SHOP_INFO.beds}台です（
              <Link href="/salon" className="underline underline-offset-2 hover:text-brown-500">
                店内・設備
              </Link>
              ）。
            </figcaption>
          </figure>
        </div>
      </section>

      {/* ===== コース ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="Courses"
            ja="二人で選びやすいコースの例"
            lead={
              pairSameSlot
                ? `この3つは、どれも予約の枠が約${[...pairSlots][0]}分です。別々に選んでも、終わる時間がそろいます。料金は税込です。`
                : '予約の枠の長さは、カードに書いています。料金は税込です。'
            }
          />
          <div className="mt-10">
            <CourseCards ids={PAIR_IDS} cta="pair-courses" />
          </div>
          <p className="mt-8 max-w-3xl text-sm text-stone-700 leading-relaxed">
            「{hs60.name}」は{hs60.breakdown}。もみほぐしと頭のケアを組み合わせたコースです。ほかの組み合わせは
            <Link href="/menu/set" className={linkCls}>
              セットコース
            </Link>
            にまとめています。
          </p>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="FAQ" ja="ペアでのご利用についてのご質問" />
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

      <BookingPanel cta="pair-bottom" />
    </>
  )
}
