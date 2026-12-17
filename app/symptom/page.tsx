import type { Metadata } from 'next'
import Link from 'next/link'
import Breadcrumb from '@/components/ui/Breadcrumb'
import SectionHeader from '@/components/ui/SectionHeader'
import ReserveButton from '@/components/ui/ReserveButton'
import BookingPanel from '@/components/sections/BookingPanel'
import { BMERIT_URL, SHOP_INFO } from '@/lib/constants'
import { courseById, type CourseCategory } from '@/data/menu'

/*
 * 部位・場面から選ぶ（/symptom の一覧）。4つの部位と4つの場面のページへの入口。
 * 体の不調の名前ではなく「ほぐす部位」と「その日の過ごし方」で並べる（docs/content-rules.md）。
 * コースの名前・分数は data/menu.ts から作る
 */

const PATH = '/symptom'

const body70 = courseById('body-70')
const body100 = courseById('body-100')
const body120 = courseById('body-120')

const TITLE = '部位・場面から選ぶもみほぐし｜MARISA 君津店'
const DESCRIPTION = `肩・首、腰・背中、目元・頭、脚・足裏の4つの部位と、全身をほぐしたい日やデスクワーク・運転・運動のあとの場面から、コースを選べます。営業${SHOP_INFO.hours}・当日予約可。`

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ['もみほぐし 部位 選び方', '肩 首 もみほぐし', '立ち仕事 足つぼ', 'パソコン作業 ヘッドケア', 'デスクワーク もみほぐし'],
  openGraph: {
    siteName: SHOP_INFO.name,
    title: TITLE,
    description: DESCRIPTION,
    url: PATH,
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
    locale: 'ja_JP',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: PATH },
}

const facts = [`営業 ${SHOP_INFO.hours}`, '当日予約可', SHOP_INFO.parking]

const PREFIX: Partial<Record<CourseCategory, string>> = {
  body: 'もみほぐし',
  headset: 'ヘッドセット',
  footset: '足つぼセット',
  head: 'ヘッドケア',
  foot: '足つぼ',
}

/** カードに出す短いコース名（例：もみほぐし45分・もみほぐし計70分・ヘッドセット60分） */
function shortName(id: string) {
  const c = courseById(id)
  const total = c.category === 'body' && c.breakdown ? '計' : ''
  return `${PREFIX[c.category] ?? ''}${total}${c.minutes}分`
}

type Entry = { href: string; en: string; label: string; desc: string; ids: string[] }

const byArea: Entry[] = [
  {
    href: '/symptom/stiff-shoulder',
    en: 'Shoulders & Neck',
    label: '肩・首まわり',
    desc: '首の付け根・肩・肩甲骨のまわりを中心に。短めの時間から選べます。',
    ids: ['body-45', 'body-70', 'headset-60'],
  },
  {
    href: '/symptom/lower-back',
    en: 'Back & Waist',
    label: '腰・背中まわり',
    desc: '背中から腰、お尻の上のあたりまで。うつ伏せで、ゆっくりほぐします。',
    ids: ['body-45', 'body-70', 'body-100'],
  },
  {
    href: '/symptom/eye-fatigue',
    en: 'Head Care',
    label: '目元・頭まわり',
    desc: 'パソコンや運転で目を使った日に。髪を濡らさないドライのヘッドケアと、そのセット。',
    ids: ['head-15', 'head-30', 'headset-60', 'headset-90'],
  },
  {
    href: '/symptom/leg-fatigue',
    en: 'Legs & Feet',
    label: '脚・足裏',
    desc: '立ち仕事や歩いた日に。足裏を中心にした足つぼと、もみほぐしを組み合わせた足つぼセット。',
    ids: ['foot-30', 'foot-60', 'footset-60', 'footset-90'],
  },
]

const byScene: Entry[] = [
  {
    href: '/symptom/fatigue',
    en: 'Full Body',
    label: '全身をほぐしたい日',
    desc: `どこか1か所ではなく、全身をひととおり。計${body70.minutes}分・計${body100.minutes}分・${body120.minutes}分から選べます。`,
    ids: ['body-70', 'body-100', 'body-120'],
  },
  {
    href: '/symptom/desk-work',
    en: 'After Desk Work',
    label: 'デスクワークのあと',
    desc: '座りっぱなしの一日のあとに。肩・首・背中から、マウスを持つ腕まで。',
    ids: ['body-70', 'headset-60', 'headset-90'],
  },
  {
    href: '/symptom/commute-fatigue',
    en: 'After Driving',
    label: '車の運転・通勤のあと',
    desc: `運転が長かった日の帰りに。無料駐車場があり、最終受付は${SHOP_INFO.lastOrder}です。`,
    ids: ['body-45', 'body-70', 'footset-90'],
  },
  {
    href: '/symptom/sports',
    en: 'After Sports',
    label: '運動・スポーツのあと',
    desc: '走った日、ゴルフの日、体を動かした日に。その日に使った部位を中心に。',
    ids: ['body-70', 'body-100', 'footset-90'],
  },
]

function EntryCards({ entries }: { entries: Entry[] }) {
  return (
    <ul className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-5">
      {entries.map((e) => (
        <li key={e.href}>
          <Link
            href={e.href}
            className="group flex h-full flex-col border border-sand-200 bg-cream-50 p-7 hover:border-brown-300 transition-colors"
          >
            <span className="font-en text-xs tracking-widest uppercase text-brown-400 mb-2">{e.en}</span>
            <h3 className="text-lg font-light tracking-wide text-stone-800 mb-3">{e.label}</h3>
            <p className="text-sm text-stone-700 leading-loose">{e.desc}</p>
            <p className="mt-4 text-xs text-stone-600 leading-relaxed">主なコース：{e.ids.map(shortName).join('・')}</p>
            <span className="mt-auto pt-5 self-start text-xs tracking-widest text-brown-600 border-b border-brown-300 pb-px group-hover:text-brown-500 transition-colors">
              詳しく見る →
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export default function ChooseByAreaPage() {
  return (
    <>
      {/* ===== ヒーロー ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: '部位・場面から選ぶ' }]} />
          <div className="mt-4 max-w-3xl">
            <p className="font-en text-xs tracking-widest uppercase text-brown-400 mb-3">{'Choose by Area & Scene'}</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800 leading-snug">
              ほぐしたい部位・場面から選ぶ
            </h1>
            <p className="mt-5 text-stone-700 text-sm leading-loose">
              肩・首を中心にしたい日もあれば、全身をゆっくりほぐしたい日もあります。
              ほぐしたい部位と、その日の過ごし方から、コースの時間と組み合わせを選んでみてください。
            </p>
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="営業のご案内">
              {facts.map((f) => (
                <li key={f} className="text-xs text-stone-700 border border-sand-300 bg-cream-50 px-3 py-1">
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <ReserveButton href={BMERIT_URL} label="空き状況を見る・予約する" cta="symptom-hero" />
              <Link
                href="/menu"
                className="text-sm tracking-wide text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500 transition-colors"
              >
                メニュー・料金を見る
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ===== 部位から選ぶ ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="By Area"
            ja="4つの部位から選ぶ"
            lead="どこを中心にほぐしたいかが決まっている日は、こちらから。各ページに、コースの選び方と当日の流れをまとめています。"
          />
          <EntryCards entries={byArea} />
        </div>
      </section>

      {/* ===== 場面から選ぶ ===== */}
      <section className="py-16 lg:py-24 bg-cream-100">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="By Scene"
            ja="4つの場面から選ぶ"
            lead="その日の過ごし方から選ぶときは、こちらから。どの部位に時間をかけるかは、当日にご相談いただけます。"
          />
          <EntryCards entries={byScene} />
        </div>
      </section>

      {/* ===== 迷ったとき ===== */}
      <section className="py-16 lg:py-20 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Not Sure?" ja={`迷ったときは、計${body70.minutes}分から`} />
          <div className="mt-2 space-y-4 text-sm text-stone-700 leading-loose">
            <p>
              部位がひとつに決まらない日は、計{body70.minutes}分（{body70.breakdown}）が選びやすいコースです。
              全身をひととおりほぐしたうえで、10分をその日いちばんほぐしたい部位に使えます。
            </p>
            <p>時間と組み合わせの考え方は「コースの選び方」に、すべての料金は「メニュー・料金」にまとめています。</p>
          </div>
          <ul className="mt-8 flex flex-wrap gap-3">
            {[
              { label: 'コースの選び方', href: '/guide/course-selection' },
              { label: 'メニュー・料金', href: '/menu' },
              { label: 'はじめての方へ', href: '/first' },
            ].map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="inline-block border border-sand-300 bg-cream-50 px-5 py-3 text-sm text-stone-700 tracking-wide hover:border-brown-300 hover:text-brown-600 transition-colors"
                >
                  {l.label} →
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ===== ご利用の前に ===== */}
      <section className="py-12 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <div className="border border-sand-300 bg-cream-50 p-6">
            <h2 className="text-sm font-medium text-stone-800 tracking-wide mb-3">ご利用の前に</h2>
            <p className="text-sm text-stone-700 leading-loose">
              痛み・しびれ・発熱など体調に不安があるときは、施術を控えて医療機関にご相談ください。
            </p>
            <p className="mt-1 text-sm text-stone-700 leading-loose">
              妊娠中の方・おけがのある方・咳やくしゃみが続いている方は、お断りする場合があります。
            </p>
          </div>
        </div>
      </section>

      <BookingPanel cta="symptom-bottom" />
    </>
  )
}
