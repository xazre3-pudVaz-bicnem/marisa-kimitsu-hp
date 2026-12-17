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
import { ACUPUNCTURE_SCHEDULE, BMERIT_URL, PHONE, PHONE_TEL, SHOP_INFO } from '@/lib/constants'
import { courseById, type Course } from '@/data/menu'

/*
 * 夜遅くに：閉店（24:00）・最終受付（23:00）と、予約の枠（data/menu.ts の slotMinutes）から逆算した開始の時刻の目安。
 * 「この時刻までに始まる枠なら閉店までに収まる」という計算で、空き状況ではない（空きは予約の画面で見てもらう）。
 * 「時間外は要相談」（ホットペッパービューティー）は、電話での相談の案内としてだけ書く（約束にしない）
 */

const toMin = (t: string) => {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}
const hhmm = (min: number) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`

const CLOSE = toMin(SHOP_INFO.closeTime)
const LAST = toMin(SHOP_INFO.lastOrder)
const closeLabel = `${Math.floor(CLOSE / 60) % 24}時`

/** 閉店までに予約の枠が収まる、開始の時刻の目安（最終受付より遅くはならない） */
const latestStart = (c: Course) => Math.min(LAST, CLOSE - c.slotMinutes)

// 夜に受けられるコース（鍼灸・美容鍼は担当日が決まっているので表に入れない。耳つぼの体験も除く）
const NIGHT_IDS = [
  'head-15',
  'head-30',
  'body-45',
  'foot-30',
  'body-70',
  'headset-60',
  'footset-60',
  'foot-60',
  'body-100',
  'headset-90',
  'footset-90',
  'body-120',
  'headset-120',
  'footset-120',
]

const GROUPS: [number, Course[]][] = (() => {
  const map = new Map<number, Course[]>()
  for (const c of NIGHT_IDS.map(courseById)) {
    const t = latestStart(c)
    map.set(t, [...(map.get(t) ?? []), c])
  }
  return [...map.entries()].sort((a, b) => b[0] - a[0])
})()

const atLast = NIGHT_IDS.map(courseById).filter((c) => latestStart(c) === LAST)
const b70 = courseById('body-70')
const hs60 = courseById('headset-60')

const ACU_TEXT = ACUPUNCTURE_SCHEDULE.map((s) => (s.time.includes('〜') ? `${s.day} ${s.time}` : `${s.day}は${s.time}`)).join('、')

export const metadata: Metadata = {
  title: `夜遅くのもみほぐし（${closeLabel}まで営業）｜MARISA 君津店`,
  description: `閉店は${SHOP_INFO.closeTime}、最終受付は${SHOP_INFO.lastOrder}。遅い時間ほど、閉店までに収まるコースが限られます。予約の枠の長さから計算した、コースごとの開始の時刻の目安と、夜に来るときの案内です。`,
  keywords: ['君津 もみほぐし 夜', '君津 もみほぐし 0時まで', '君津 リラクゼーション 夜遅く', '君津 ヘッドスパ 夜'],
  openGraph: {
    title: `夜遅くのもみほぐし（${closeLabel}まで営業）｜MARISA 君津店`,
    description: `閉店${SHOP_INFO.closeTime}・最終受付${SHOP_INFO.lastOrder}。コースごとに、何時までに始めればよいかの目安。`,
    url: '/scene/night',
    siteName: SHOP_INFO.name,
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
    locale: 'ja_JP',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: '/scene/night' },
}

const FACTS = [`閉店 ${SHOP_INFO.closeTime}`, `最終受付 ${SHOP_INFO.lastOrder}`, '当日予約OK', '無料駐車場']

const FAQS = [
  {
    q: '23時に着く場合、どのコースなら受けられますか？',
    a: `最終受付の${SHOP_INFO.lastOrder}に始まる枠なら、予約の枠が${CLOSE - LAST}分以内のコースが、閉店の${SHOP_INFO.closeTime}までに収まります（${atLast.map((c) => c.name).join('・')}）。実際に選べる時刻は、予約の画面でご確認ください。`,
  },
  {
    q: '閉店の時間を過ぎる長さで受けたいときは？',
    a: `予約の画面で選べない時刻やコースをご希望のときは、お電話（${PHONE}）でご相談ください。ご希望に沿えないこともあります。`,
  },
  {
    q: '夜に鍼灸や美容鍼は受けられますか？',
    a: `はり師・きゅう師の資格を持つスタッフが担当します。担当日は、${ACU_TEXT}。予約は公式WEB予約・お電話のみで、ホットペッパービューティーでは受け付けていません。`,
  },
]

const RELATED = [
  { label: '仕事帰りに', href: '/scene/after-work', desc: '着替え・駐車場・移動の前の予約のこと' },
  { label: '眠る前のひとときに', href: '/scene/before-sleep', desc: '遅い時間に受けやすい短めのコース' },
  { label: '当日予約したい', href: '/scene/same-day', desc: '今日の空き状況を確かめる3つの方法' },
  { label: '車で来る', href: '/scene/parking', desc: '無料駐車場の場所と、各方面からの距離' },
  { label: 'ヘッドケア（ドライヘッドスパ）', href: '/menu/head', desc: '15分・30分から受けられる頭のケア' },
  { label: '施術のあとの過ごし方', href: '/guide/after-care', desc: '帰り道や、その日の夜のこと' },
]

export default function SceneNightPage() {
  return (
    <>
      <JsonLd data={faqSchema(FAQS)} />

      {/* ===== Hero ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: 'ご利用シーン', href: '/scene' }, { label: '夜遅くに' }]} />
          <div className="mt-4 max-w-2xl">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">Late Night</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800 leading-snug">
              夜は{closeLabel}まで。
              <br />
              遅い時間に受けられるコースの目安
            </h1>
            <p className="mt-5 text-stone-700 text-sm leading-loose">
              閉店は{SHOP_INFO.closeTime}、最終受付は{SHOP_INFO.lastOrder}です。夜遅くは、閉店までに予約の枠が収まるコースから選ぶことになります。
              コースごとに、何時までに始めればよいかをまとめました。
            </p>
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="お店の基本情報">
              {FACTS.map((f) => (
                <li key={f} className="text-xs tracking-wide text-brown-700 bg-cream-50 border border-sand-300 px-3 py-1.5">
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-col sm:flex-row gap-3" data-cta="night-hero">
              <ReserveButton label="空き状況を見る・予約する" cta="night-hero" />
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

      {/* ===== 何時までに始めればいいか ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="Start Time"
            ja="何時までに始めればいいか"
            lead={`予約の枠（お着替え・ご相談を含む）を、閉店の${SHOP_INFO.closeTime}から逆算した目安です。`}
          />
          <p className="mt-6 text-sm text-stone-700 leading-loose">
            たとえば「{b70.name}」は、予約の枠が約{b70.slotMinutes}分です。{hhmm(CLOSE - b70.slotMinutes)}に始まると、{SHOP_INFO.closeTime}
            に終わります。どのコースも、開始は最終受付の{SHOP_INFO.lastOrder}までが目安です。
          </p>
          <table className="mt-8 w-full text-sm border-t border-sand-200">
            <caption className="sr-only">閉店までに予約の枠が収まる、開始の時刻の目安</caption>
            <thead>
              <tr className="border-b border-sand-200 text-xs text-stone-600">
                <th scope="col" className="py-3 pr-4 text-left font-normal whitespace-nowrap">開始の目安</th>
                <th scope="col" className="py-3 text-left font-normal">コース（予約の枠）</th>
              </tr>
            </thead>
            <tbody>
              {GROUPS.map(([t, list]) => (
                <tr key={t} className="border-b border-sand-200 align-top">
                  <th scope="row" className="py-4 pr-4 text-left whitespace-nowrap">
                    <span className="font-en text-xl text-brown-600">{hhmm(t)}</span>
                    <span className="text-xs text-stone-600"> まで</span>
                  </th>
                  <td className="py-4">
                    <ul className="space-y-1 text-stone-700">
                      {list.map((c) => (
                        <li key={c.id}>
                          {c.name}
                          <span className="text-xs text-stone-600">（約{c.slotMinutes}分）</span>
                        </li>
                      ))}
                    </ul>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-8 border border-sand-200 bg-sand-100 p-6 text-sm text-stone-700 leading-loose space-y-3" data-cta="night-note">
            <p>
              これは計算の目安です。実際に選べる開始の時刻は、
              <a href={BMERIT_URL} target="_blank" rel="noopener noreferrer" className="text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500">
                公式WEB予約
              </a>
              の日時の画面（コースを選んだあと）でご確認ください。
            </p>
            <p>
              最終受付より遅い時間や、閉店を越える長さをご希望のときは、お電話（
              <a href={PHONE_TEL} className="text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500">
                {PHONE}
              </a>
              ）でご相談ください。ご希望に沿えないこともあります。
            </p>
          </div>
        </div>
      </section>

      {/* ===== 夜に来るときのこと ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-6xl mx-auto px-5 lg:px-8 grid lg:grid-cols-[1.2fr_1fr] gap-10 lg:gap-14 items-start">
          <div>
            <SectionHeader en="At Night" ja="夜に来るときのこと" />
            <div className="mt-8 space-y-5">
              <div className="border border-sand-200 bg-cream-50 p-6">
                <h3 className="text-base font-medium text-stone-800 mb-2 tracking-wide">当日の夜に予約する</h3>
                <p className="text-sm text-stone-700 leading-loose">
                  夜の空き状況も、予約の画面で確かめられます。仕事が終わる時間がわかったら、その時点で空いている時刻を選んで予約できます。
                </p>
                <p className="mt-2 text-sm">
                  <Link href="/scene/same-day" className="text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500">
                    当日予約の手順
                  </Link>
                </p>
              </div>
              <div className="border border-sand-200 bg-cream-50 p-6">
                <h3 className="text-base font-medium text-stone-800 mb-2 tracking-wide">車で来る</h3>
                <p className="text-sm text-stone-700 leading-loose">
                  {SHOP_INFO.parkingDetail}
                  {SHOP_INFO.landmark}
                </p>
              </div>
              <div className="border border-sand-200 bg-cream-50 p-6">
                <h3 className="text-base font-medium text-stone-800 mb-2 tracking-wide">帰り道のこと</h3>
                <p className="text-sm text-stone-700 leading-loose">
                  受けたあとは、すぐに車を出さず、少し休んでから運転してください。眠気があるときは、無理に運転しないでください。
                </p>
                <p className="mt-2 text-sm">
                  <Link href="/guide/after-care" className="text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500">
                    施術のあとの過ごし方
                  </Link>
                </p>
              </div>
            </div>
          </div>
          <figure className="lg:mt-16">
            <div className="relative aspect-[3/2] overflow-hidden">
              <Image
                src="/LINE_ALBUM_もみほぐしMARISA_260615_37.jpg"
                alt="やわらかい明かりの中の施術ベッド"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
            </div>
            <figcaption className="mt-2 text-xs text-stone-600">施術ベッド。ベッドは{SHOP_INFO.beds}台です。</figcaption>
          </figure>
        </div>
      </section>

      {/* ===== コース ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="Courses"
            ja="遅い時間に選びやすいコース"
            lead="予約の枠が短いほど、遅い時間まで選べます。料金は税込です。"
          />
          <div className="mt-10">
            <CourseCards ids={['body-45', 'foot-30', 'body-70', 'headset-60']} cta="night-courses" columns={2} />
          </div>
          <div className="mt-10 max-w-3xl space-y-3 text-sm text-stone-700 leading-relaxed">
            <p>
              {hhmm(latestStart(b70))}を過ぎてからは、予約の枠が{CLOSE - LAST}分以内のコース（{atLast.map((c) => c.name).join('・')}）が目安です。
            </p>
            <p>
              {hhmm(latestStart(b70))}までに始められるなら、{b70.name}や{hs60.name}も、閉店までに収まる計算です。
            </p>
          </div>
          <p className="mt-6 max-w-3xl text-sm text-stone-700 leading-relaxed">
            頭のケアだけを受けたいときは、
            <Link href="/menu/head" className="text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500">
              ヘッドケア
            </Link>
            （15分・30分）も選べます。
          </p>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="FAQ" ja="夜遅くの来店についてのご質問" />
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

      <BookingPanel cta="night-bottom" />
    </>
  )
}
