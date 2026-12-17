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
 * 休日にゆっくり：長めのコース（計100分・120分・ヘッドセット120分 など）の違い、一日の予定に合わせた時間の目安、土日の予約。
 * 時刻の例は、開店・閉店の時刻と予約の枠（data/menu.ts の slotMinutes）から計算する。混み具合・空き状況は書かない
 */

const toMin = (t: string) => {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}
const hhmm = (min: number) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`

const OPEN = toMin(SHOP_INFO.openTime)
const CLOSE = toMin(SHOP_INFO.closeTime)
const LAST = toMin(SHOP_INFO.lastOrder)
/** 計算の例に使う午後の開始の時刻（店の事実ではない） */
const SAMPLE_AFTERNOON = '14:00'

const b100 = courseById('body-100')
const b120 = courseById('body-120')
const hs120 = courseById('headset-120')
const fs120 = courseById('footset-120')

const CLOSED = SHOP_INFO.closedDays.split('（')[0]
const latestStart = (slot: number) => Math.min(LAST, CLOSE - slot)

const LONG_IDS = ['body-100', 'body-120', 'headset-90', 'headset-120', 'footset-90', 'footset-120']

const PLAN = [
  {
    label: '朝から',
    start: OPEN,
    course: b120,
    note: '開店の時刻から始めると、お昼ごろに終わる計算です。',
  },
  {
    label: '午後に',
    start: toMin(SAMPLE_AFTERNOON),
    course: hs120,
    note: '昼食のあとに始めて、夕方の予定の前に終わる計算です。',
  },
  {
    label: '夜に',
    start: latestStart(fs120.slotMinutes),
    course: fs120,
    note: '予約の枠が長いコースは、この時刻までの開始が目安です。',
  },
]

export const metadata: Metadata = {
  title: '休日にゆっくり・長めのコース｜MARISA 君津店',
  description: `休日に時間をかけて受けるなら、計${b100.minutes}分・${b120.minutes}分のもみほぐしや${hs120.name}。営業${SHOP_INFO.hours}、${CLOSED}。予定に合わせた時間の目安と、土日の予約のしかたをまとめました。`,
  keywords: ['君津 もみほぐし 休日', '君津 もみほぐし 土日', '君津 もみほぐし 120分', '君津 ヘッドスパ 休日'],
  openGraph: {
    title: '休日にゆっくり・長めのコース｜MARISA 君津店',
    description: `計${b100.minutes}分・${b120.minutes}分など、長めのコースの違いと、一日の予定に合わせた時間の目安。`,
    url: '/scene/holiday',
    siteName: SHOP_INFO.name,
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
    locale: 'ja_JP',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: '/scene/holiday' },
}

const FACTS = [`開店 ${SHOP_INFO.openTime}`, `最終受付 ${SHOP_INFO.lastOrder}`, CLOSED, '無料駐車場', `ベッド${SHOP_INFO.beds}台`]

const FAQS = [
  {
    q: `計${b100.minutes}分と${b120.minutes}分のコースは、何が違いますか？`,
    a: `計${b100.minutes}分は「${b100.breakdown}」で、10分をお好きな部位に使えます。${b120.minutes}分は、全身を時間をかけてほぐすコースです。予約の枠は、計${b100.minutes}分が約${b100.slotMinutes}分、${b120.minutes}分が約${b120.slotMinutes}分です。`,
  },
  {
    q: `${hs120.name}は、どんな内容ですか？`,
    a: `${hs120.breakdown}です。全身のもみほぐしに、髪を濡らさないドライのヘッドケアが加わります。予約の枠は約${hs120.slotMinutes}分です。`,
  },
  {
    q: '土日に受けたいときは、いつごろ予約すればいいですか？',
    a: '日にちが決まったら、早めのご予約がおすすめです。希望の時刻を選びやすくなります。空いている時刻は、公式WEB予約でコースを選んだあとの日時の画面で確かめられます。',
  },
  {
    q: '朝の開店すぐの時間にも、予約できますか？',
    a: `開店は${SHOP_INFO.openTime}です。${SHOP_INFO.openTime}からの枠が空いていれば、予約できます。公式WEB予約の日時の画面か、お電話でご確認ください。`,
  },
]

const RELATED = [
  { label: 'ペア・ご家族で', href: '/scene/pair', desc: '二人で同じ時間に受けたいときの予約のしかた' },
  { label: 'セットコース', href: '/menu/set', desc: 'もみほぐしにヘッドケアや足つぼを組み合わせる' },
  { label: 'もみほぐし', href: '/menu/body-care', desc: '45分から120分までの、もみほぐしのコース' },
  { label: 'コースの選び方', href: '/guide/course-selection', desc: '時間と部位から、コースを選ぶ' },
  { label: 'ヘッドケアのガイド', href: '/guide/head-care', desc: '受ける前に知っておきたいこと' },
  { label: '施術のあとの過ごし方', href: '/guide/after-care', desc: '長めのコースを受けた日の過ごし方' },
]

const linkCls = 'text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500'

export default function SceneHolidayPage() {
  return (
    <>
      <JsonLd data={faqSchema(FAQS)} />

      {/* ===== Hero ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: 'ご利用シーン', href: '/scene' }, { label: '休日にゆっくり' }]} />
          <div className="mt-4 max-w-2xl">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">Holiday</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800 leading-snug">
              休日は、長めのコースで
              <br />
              ゆっくりと
            </h1>
            <p className="mt-5 text-stone-700 text-sm leading-loose">
              時間に余裕のある休日は、長めのコースも選びやすい日です。もみほぐし計{b100.minutes}分・{b120.minutes}分や、
              頭のケアまで受けられる{hs120.name}など。一日の予定に合わせた時間の目安と、予約のしかたをまとめました。
            </p>
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="お店の基本情報">
              {FACTS.map((f) => (
                <li key={f} className="text-xs tracking-wide text-brown-700 bg-cream-50 border border-sand-300 px-3 py-1.5">
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-col sm:flex-row gap-3" data-cta="holiday-hero">
              <ReserveButton label="空き状況を見る・予約する" cta="holiday-hero" />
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

      {/* ===== 予定に合わせた時間の目安 ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-6xl mx-auto px-5 lg:px-8 grid lg:grid-cols-[1.2fr_1fr] gap-10 lg:gap-14 items-start">
          <div>
            <SectionHeader
              en="Plan Your Day"
              ja="一日の予定に合わせて"
              lead="長いコースは、予約の枠も長くなります。始める時刻に枠の長さを足すと、終わりの目安になります。"
            />
            <ol className="mt-8 space-y-4">
              {PLAN.map((p) => (
                <li key={p.label} className="border border-sand-200 bg-cream-50 p-6">
                  <p className="text-xs tracking-widest text-brown-600">{p.label}</p>
                  <p className="mt-2 text-base text-stone-800 tracking-wide">
                    {hhmm(p.start)}〜{hhmm(p.start + p.course.slotMinutes)}ごろ
                    <span className="ml-2 text-sm text-stone-700">{p.course.name}</span>
                  </p>
                  <p className="mt-2 text-sm text-stone-700 leading-relaxed">
                    予約の枠は約{p.course.slotMinutes}分。{p.note}
                  </p>
                </li>
              ))}
            </ol>
            <p className="mt-6 text-sm text-stone-700 leading-relaxed">
              時刻は計算の例です。実際に選べる時刻は、公式WEB予約でコースを選んだあとの日時の画面でご確認ください。
            </p>
          </div>
          <figure className="lg:mt-16">
            <div className="relative aspect-[3/2] overflow-hidden">
              <Image
                src="/LINE_ALBUM_もみほぐしMARISA_260615_25.jpg"
                alt="あおむけになり、目元にタオルをかけて受けるヘッドケア"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
            </div>
            <figcaption className="mt-2 text-xs text-stone-600">ヘッドケアは、髪を濡らさないドライのケアです。</figcaption>
          </figure>
        </div>
      </section>

      {/* ===== コース ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="Courses"
            ja="休日に選びやすい、長めのコース"
            lead="全身を時間をかけてほぐすか、頭や足裏のケアを組み合わせるかで選んでください。料金は税込です。"
          />
          <div className="mt-10">
            <CourseCards ids={['body-100', 'body-120', 'headset-120', 'footset-120']} cta="holiday-courses" columns={2} />
          </div>
          <div className="mt-12 max-w-3xl">
            <h3 className="text-lg font-light tracking-wide text-stone-800">長めのコースの中身と、予約の枠</h3>
            <table className="mt-5 w-full text-sm border-t border-sand-300">
              <caption className="sr-only">長めのコースの内容と、予約の枠の長さ</caption>
              <thead>
                <tr className="border-b border-sand-300 text-xs text-stone-600">
                  <th scope="col" className="py-3 pr-3 text-left font-normal">コース</th>
                  <th scope="col" className="py-3 pr-3 text-left font-normal">内容</th>
                  <th scope="col" className="py-3 text-left font-normal whitespace-nowrap">予約の枠</th>
                </tr>
              </thead>
              <tbody>
                {LONG_IDS.map((id) => {
                  const c = courseById(id)
                  return (
                    <tr key={id} className="border-b border-sand-300 align-top">
                      <th scope="row" className="py-3 pr-3 text-left font-medium text-stone-800">
                        {c.name}
                      </th>
                      <td className="py-3 pr-3 text-stone-700">{c.breakdown ?? `もみほぐし${c.minutes}分`}</td>
                      <td className="py-3 text-stone-700 whitespace-nowrap">約{c.slotMinutes}分</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <p className="mt-6 text-sm text-stone-700 leading-relaxed">
              組み合わせのコースは
              <Link href="/menu/set" className={linkCls}>
                セットコース
              </Link>
              、時間の選び方は
              <Link href="/guide/course-selection" className={linkCls}>
                コースの選び方
              </Link>
              にまとめています。
            </p>
          </div>
        </div>
      </section>

      {/* ===== 休日の予約 ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Booking" ja="土日・祝日の予約のこと" />
          <dl className="mt-8 divide-y divide-sand-300 border-y border-sand-300">
            <div className="py-5 sm:grid sm:grid-cols-[9rem_1fr] sm:gap-6">
              <dt className="text-sm font-medium text-stone-800">早めの予約を</dt>
              <dd className="mt-1 sm:mt-0 text-sm text-stone-700 leading-relaxed">
                日にちが決まったら、早めに予約しておくと、希望の時刻を選びやすくなります。長いコースほど、続けて空いている時間が必要になります。
              </dd>
            </div>
            <div className="py-5 sm:grid sm:grid-cols-[9rem_1fr] sm:gap-6">
              <dt className="text-sm font-medium text-stone-800">定休日</dt>
              <dd className="mt-1 sm:mt-0 text-sm text-stone-700 leading-relaxed">{SHOP_INFO.closedDays}</dd>
            </div>
            <div className="py-5 sm:grid sm:grid-cols-[9rem_1fr] sm:gap-6">
              <dt className="text-sm font-medium text-stone-800">二人で受けたい</dt>
              <dd className="mt-1 sm:mt-0 text-sm text-stone-700 leading-relaxed">
                ベッドは{SHOP_INFO.beds}台です。ペアでのご予約は、あらかじめお電話で確認をお願いしています。
                <Link href="/scene/pair" className={`ml-1 ${linkCls}`}>
                  ペア・ご家族で
                </Link>
              </dd>
            </div>
            <div className="py-5 sm:grid sm:grid-cols-[9rem_1fr] sm:gap-6">
              <dt className="text-sm font-medium text-stone-800">受けたあと</dt>
              <dd className="mt-1 sm:mt-0 text-sm text-stone-700 leading-relaxed">
                長めのコースのあとは、すぐに次の予定に向かわず、少し休んでからお帰りください。ドリンクのサービスもあります。
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="FAQ" ja="休日の来店についてのご質問" />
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

      <BookingPanel cta="holiday-bottom" />
    </>
  )
}
