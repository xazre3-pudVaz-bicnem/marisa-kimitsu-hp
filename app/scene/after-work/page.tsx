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
import { BMERIT_URL, HPB_URL, PHONE, PHONE_TEL, SHOP_INFO } from '@/lib/constants'
import { COURSES, courseById } from '@/data/menu'

/*
 * 仕事帰りに寄る：営業時間・最終受付、コースごとの予約の枠と終わる時間の目安、服装（着替えあり）、駐車場、移動の前の予約。
 * 時刻・枠の長さ・料金は lib/constants.ts と data/menu.ts から計算する（ページに直書きしない）
 */

const toMin = (t: string) => {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}
const hhmm = (min: number) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`

const CLOSE = toMin(SHOP_INFO.closeTime)
const LAST = toMin(SHOP_INFO.lastOrder)
/** 表の計算の例に使う開始の時刻（店の事実ではない） */
const SAMPLE_START = '19:00'

const b45 = courseById('body-45')
const b70 = courseById('body-70')
const hs60 = courseById('headset-60')
const fs60 = courseById('footset-60')

const TIMING_IDS = ['body-45', 'body-70', 'headset-60', 'footset-60', 'body-100', 'headset-90']

// もみほぐし・セット・単体のうち、予約の枠がいちばん長いコースでも閉店までに収まる開始の目安
const MAIN = COURSES.filter((c) => ['body', 'headset', 'footset', 'head', 'foot'].includes(c.category))
const longest = MAIN.reduce((a, c) => (c.slotMinutes > a.slotMinutes ? c : a))
const allFitBy = Math.min(LAST, CLOSE - longest.slotMinutes)

export const metadata: Metadata = {
  title: '仕事帰りに寄れるもみほぐし｜MARISA 君津店',
  description: `仕事帰りに寄るなら、営業${SHOP_INFO.hours}。着替えはお店に用意があり、無料駐車場もあります。コースごとの予約の枠と終わる時間の目安、移動の前にスマートフォンで予約する手順をまとめました。`,
  keywords: ['君津 もみほぐし 仕事帰り', '君津 もみほぐし 夜', '仕事帰り もみほぐし 着替え', '君津 リラクゼーション 駐車場'],
  openGraph: {
    title: '仕事帰りに寄れるもみほぐし｜MARISA 君津店',
    description: `営業${SHOP_INFO.hours}。着替えあり・無料駐車場。コースごとの終わる時間の目安と、移動の前の予約のしかた。`,
    url: '/scene/after-work',
    siteName: SHOP_INFO.name,
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
    locale: 'ja_JP',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: '/scene/after-work' },
}

const FACTS = [
  `営業 ${SHOP_INFO.openTime}〜${SHOP_INFO.closeTime}`,
  `最終受付 ${SHOP_INFO.lastOrder}`,
  '着替えあり',
  '無料駐車場',
  '当日予約OK',
]

const BOOK_STEPS = [
  { title: '公式WEB予約を開く', body: 'はじめに、コースを選ぶ画面が開きます。受けたいコースを選んでください。' },
  { title: '日時の画面で時刻を選ぶ', body: 'その日の空いている時刻が出ます。担当の指名も、この画面で選べます。' },
  { title: 'お名前・連絡先を入力する', body: '入力して予約を確定します。職場を出る前や、移動の前にすませておけます。' },
]

const CHOOSE = [
  { when: '時間が限られる日', course: b45.name, note: `予約の枠は約${b45.slotMinutes}分。首・肩・背中・腰を中心にほぐします。` },
  { when: '全身をひととおり', course: `計${b70.minutes}分のコース`, note: `${b70.breakdown}。10分を、ほぐしてほしい部位に使えます。` },
  { when: '画面を長く見た日', course: hs60.name, note: `${hs60.breakdown}。肩・首・背中に、頭のケアが加わります。` },
  { when: '立ち仕事や、よく歩いた日', course: fs60.name, note: `${fs60.breakdown}。上半身と足裏を半分ずつ。` },
]

const FAQS = [
  {
    q: '職場で予約して、帰りに寄ることはできますか？',
    a: `できます。公式WEB予約はスマートフォンから開けます。コースを選ぶと日時の画面になり、空いている時刻から選べます。ホットペッパービューティーやお電話（${PHONE}）でも予約できます。`,
  },
  {
    q: '仕事帰りなら、何分のコースが選びやすいですか？',
    a: `使える時間で選んでください。予約の枠は、もみほぐし${b45.minutes}分が約${b45.slotMinutes}分、計${b70.minutes}分のコースが約${b70.slotMinutes}分です。全身をひととおりほぐしたい日は計${b70.minutes}分、時間が限られる日は${b45.minutes}分が目安です。`,
  },
  {
    q: '夜、何時までに始めれば長いコースも選べますか？',
    a: `閉店の${SHOP_INFO.closeTime}までに予約の枠が収まる時刻が目安です。${hhmm(allFitBy)}までに始まる枠なら、${longest.minutes}分のコースまで収まる計算です。実際に選べる時刻は、予約の画面でご確認ください。`,
  },
  {
    q: 'ヘッドセットと足つぼセットは、どう選べばいいですか？',
    a: `頭のケアも受けたい日はヘッドセット（${hs60.breakdown}）、足裏も受けたい日は足つぼセット（${fs60.breakdown}）です。予約の枠は、${hs60.name}が約${hs60.slotMinutes}分、${fs60.name}が約${fs60.slotMinutes}分です。`,
  },
]

const RELATED = [
  { label: '夜遅くに', href: '/scene/night', desc: '閉店までに収まるコースと、開始の時刻の目安' },
  { label: '当日予約したい', href: '/scene/same-day', desc: '今日の空き状況を確かめる3つの方法' },
  { label: '車で来る', href: '/scene/parking', desc: '無料駐車場の場所と、各方面からの距離' },
  { label: 'デスクワークのあと', href: '/symptom/desk-work', desc: '座りっぱなしの日の、コースの選び方' },
  { label: '施術のあとの過ごし方', href: '/guide/after-care', desc: '帰り道や、その日の夜のこと' },
  { label: '予約方法の違い', href: '/reservation', desc: '公式WEB予約・ホットペッパービューティー・電話' },
]

export default function SceneAfterWorkPage() {
  return (
    <>
      <JsonLd data={faqSchema(FAQS)} />

      {/* ===== Hero ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: 'ご利用シーン', href: '/scene' }, { label: '仕事帰りに' }]} />
          <div className="mt-4 max-w-2xl">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">After Work</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800 leading-snug">
              仕事帰りに、そのまま。
              <br />
              最終受付は{SHOP_INFO.lastOrder}です
            </h1>
            <p className="mt-5 text-stone-700 text-sm leading-loose">
              営業は{SHOP_INFO.hours}。施術用の着替えはお店に用意しているので、仕事の服のままお越しください。
              無料の駐車場があります。予約は、移動の前にスマートフォンから入れられます。
            </p>
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="お店の基本情報">
              {FACTS.map((f) => (
                <li key={f} className="text-xs tracking-wide text-brown-700 bg-cream-50 border border-sand-300 px-3 py-1.5">
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-col sm:flex-row gap-3" data-cta="after-work-hero">
              <ReserveButton label="空き状況を見る・予約する" cta="after-work-hero" />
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

      {/* ===== 何時に始めると、何時に終わるか ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="Timing"
            ja="何時に始めると、何時に終わるか"
            lead="予約の枠には、お着替えとご相談の時間が入っています。施術そのものの長さは、コース名の分数です。"
          />
          <table className="mt-8 w-full text-sm border-t border-sand-200">
            <caption className="sr-only">コースごとの予約の枠と、{SAMPLE_START}に始めた場合の終わりの目安</caption>
            <thead>
              <tr className="border-b border-sand-200 text-xs text-stone-600">
                <th scope="col" className="py-3 pr-3 text-left font-normal">コース</th>
                <th scope="col" className="py-3 pr-3 text-left font-normal whitespace-nowrap">予約の枠</th>
                <th scope="col" className="py-3 text-left font-normal">{SAMPLE_START}に始めると</th>
              </tr>
            </thead>
            <tbody>
              {TIMING_IDS.map((id) => {
                const c = courseById(id)
                return (
                  <tr key={id} className="border-b border-sand-200 align-top">
                    <th scope="row" className="py-3 pr-3 text-left font-medium text-stone-800">
                      {c.name}
                    </th>
                    <td className="py-3 pr-3 text-stone-700 whitespace-nowrap">約{c.slotMinutes}分</td>
                    <td className="py-3 text-stone-700 whitespace-nowrap">{hhmm(toMin(SAMPLE_START) + c.slotMinutes)}ごろまで</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p>
              表は、{SAMPLE_START}に始めた場合の計算の例です。予約の時刻に、予約の枠の長さを足すと、終わりの目安になります。
            </p>
            <p>
              遅い時間に始めるときは、閉店の{SHOP_INFO.closeTime}までに予約の枠が収まるかどうかで、選べるコースが変わります。
              コースごとの開始の目安は、
              <Link href="/scene/night" className="text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500">
                「夜遅くに」のページ
              </Link>
              にまとめています。
            </p>
          </div>
        </div>
      </section>

      {/* ===== 寄るときのこと ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-6xl mx-auto px-5 lg:px-8 grid lg:grid-cols-[1.2fr_1fr] gap-10 lg:gap-14 items-start">
          <div>
            <SectionHeader en="Before You Come" ja="仕事のあとに寄るときのこと" />
            <div className="mt-8 space-y-5">
              <div className="border border-sand-200 bg-cream-50 p-6">
                <h3 className="text-base font-medium text-stone-800 mb-2 tracking-wide">服装：仕事の服のままで</h3>
                <p className="text-sm text-stone-700 leading-loose">
                  施術用の着替えは、お店に用意しています。スーツや制服、作業着のままお越しください。
                  予約の枠には、着替えの時間も入っています。
                </p>
              </div>
              <div className="border border-sand-200 bg-cream-50 p-6">
                <h3 className="text-base font-medium text-stone-800 mb-2 tracking-wide">車：無料の駐車場に停めて</h3>
                <p className="text-sm text-stone-700 leading-loose">{SHOP_INFO.parkingDetail}</p>
                <p className="mt-2 text-sm">
                  <Link href="/scene/parking" className="text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500">
                    駐車場の場所と、各方面からの距離
                  </Link>
                </p>
              </div>
              <div className="border border-sand-200 bg-cream-50 p-6" data-cta="after-work-steps">
                <h3 className="text-base font-medium text-stone-800 mb-3 tracking-wide">予約：移動の前にスマートフォンで</h3>
                <ol className="space-y-3">
                  {BOOK_STEPS.map((s, i) => (
                    <li key={s.title} className="flex gap-4">
                      <span className="font-en text-lg text-brown-500 leading-none pt-0.5 w-6 shrink-0" aria-hidden="true">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-stone-800">{s.title}</p>
                        <p className="mt-1 text-sm text-stone-700 leading-relaxed">{s.body}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <p className="mt-4 text-sm text-stone-700 leading-relaxed">
                  <a href={BMERIT_URL} target="_blank" rel="noopener noreferrer" className="text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500">
                    公式WEB予約を開く
                  </a>
                  <span className="mx-2 text-sand-400" aria-hidden="true">
                    ｜
                  </span>
                  <a href={HPB_URL} target="_blank" rel="noopener noreferrer" className="text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500">
                    ホットペッパービューティー
                  </a>
                </p>
              </div>
            </div>
          </div>
          <figure className="lg:mt-16">
            <div className="relative aspect-[3/2] overflow-hidden">
              <Image
                src="/LINE_ALBUM_もみほぐしMARISA_260615_3.jpg"
                alt="カーテンで仕切られた施術ベッドと、ベッドの上にたたんで置かれた着替え"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
            </div>
            <figcaption className="mt-2 text-xs text-stone-600">施術用の着替えは、お店に用意しています。</figcaption>
          </figure>
        </div>
      </section>

      {/* ===== コース ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="Courses"
            ja="仕事帰りに選びやすいコース"
            lead="使える時間と、ほぐしてほしい部位で選んでください。料金は税込です。"
          />
          <div className="mt-10">
            <CourseCards ids={['body-45', 'body-70', 'headset-60', 'footset-60']} cta="after-work-courses" columns={2} />
          </div>
          <div className="mt-12 max-w-3xl">
            <h3 className="text-lg font-light tracking-wide text-stone-800">選び方の目安</h3>
            <dl className="mt-5 divide-y divide-sand-200 border-y border-sand-200">
              {CHOOSE.map((row) => (
                <div key={row.when} className="py-4 sm:grid sm:grid-cols-[11rem_1fr] sm:gap-6">
                  <dt className="text-sm font-medium text-stone-800">{row.when}</dt>
                  <dd className="mt-1 sm:mt-0 text-sm text-stone-700 leading-relaxed">
                    <span className="text-stone-800">{row.course}</span>。{row.note}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-sm text-stone-700 leading-relaxed">
              ほぐしてほしい部位から選ぶときは、
              <Link href="/symptom/desk-work" className="text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500">
                デスクワークのあと
              </Link>
              ・
              <Link href="/symptom/leg-fatigue" className="text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500">
                脚・足裏
              </Link>
              ・
              <Link href="/symptom/commute-fatigue" className="text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500">
                車の運転のあと
              </Link>
              のページもどうぞ。
            </p>
          </div>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="FAQ" ja="仕事帰りの来店についてのご質問" />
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

      <BookingPanel cta="after-work-bottom" />
    </>
  )
}
