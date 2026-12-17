import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import Breadcrumb from '@/components/ui/Breadcrumb'
import SectionHeader from '@/components/ui/SectionHeader'
import ReserveButton from '@/components/ui/ReserveButton'
import CourseCards from '@/components/sections/CourseCards'
import BookingPanel from '@/components/sections/BookingPanel'
import JsonLd from '@/components/seo/JsonLd'
import { BMERIT_URL, DRIVE_FROM, SHOP_INFO } from '@/lib/constants'
import { courseById } from '@/data/menu'
import { faqSchema } from '@/lib/schema'

/*
 * 場面から選ぶ：車の運転・通勤のあと（URL は前のページのまま）。
 * 運転で使う部位と、車で来る日の案内（駐車場・道順の目安）。体の変化や結果はうたわない（docs/content-rules.md）。
 * 車での時間は lib/constants.ts の DRIVE_FROM だけを使う
 */

const PATH = '/symptom/commute-fatigue'

const body45 = courseById('body-45')
const body70 = courseById('body-70')
const footset90 = courseById('footset-90')
const head15 = courseById('head-15')

const TITLE = '車の運転・通勤のあとのもみほぐし｜MARISA 君津店'
const DESCRIPTION = `運転が長かった日に、肩・首・腰・脚をほぐすコースと流れ。${SHOP_INFO.parking}、${SHOP_INFO.interchange}。営業${SHOP_INFO.hours}・当日予約可。`

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ['車通勤 もみほぐし', '運転のあと もみほぐし', '長距離運転 肩 首 ほぐす'],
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

const scenes = [
  {
    title: '往復の車通勤が続いた週',
    desc: '毎日の行き帰りで、ハンドルを握る時間が積み重なった週の終わりに。',
  },
  {
    title: '仕事で一日じゅう運転した日',
    desc: '営業まわりや配送で、車の乗り降りをくり返した日に。',
  },
  {
    title: '渋滞にはまった帰り道',
    desc: 'ブレーキを踏んでは止まる、の帰り道。家に着く前に、ひと休みしたい日に。',
  },
  {
    title: '家族の送り迎えが重なった日',
    desc: '駅や習いごと、買い物への送り迎えで、何度も車を出した日に。',
  },
  {
    title: '長距離のドライブから帰った日',
    desc: '帰省や旅行で、長い距離を運転した日に。高速道路を降りてから寄る選び方も。',
  },
]

const driveFrom = [DRIVE_FROM.kimitsuIc, DRIVE_FROM.kisarazuStation, DRIVE_FROM.aoboriStation, DRIVE_FROM.sodegauraStation]

const areas = [
  { name: '肩・首の付け根', desc: 'ハンドルを握っていた腕から、肩・首の付け根へ。' },
  { name: '背中と腰', desc: '座席に預けていた背中と腰を、うつ伏せでほぐします。' },
  { name: '脚', desc: 'ペダルを踏む右脚など。太ももの裏から、ふくらはぎへ。' },
  { name: '足裏（足つぼセット）', desc: '足つぼセットなら、足裏のケアも組み合わせられます。' },
]

const steps = [
  {
    title: '車を停めて、受付へ',
    desc: '店舗前か店舗裏の駐車場に停めて、そのままお入りください。',
  },
  {
    title: '運転していた時間をうかがいます',
    desc: 'どのくらい運転していたか、ほぐしたい場所はどこか。強さの好みもお聞きします。',
  },
  {
    title: 'お着替え',
    desc: 'お着替えを用意しています。運転しやすい服のままで大丈夫です。',
  },
  {
    title: 'うつ伏せで、肩から腰へ',
    desc: '首の付け根から肩、背中、腰へ。座席に預けていた背中側を、順にほぐします。',
  },
  {
    title: '脚と、10分の使い方',
    desc: '計70分・計100分の10分は、腰や右脚など、お好きな部位にあてられます。',
  },
]

const faqs: { q: string; a: string }[] = [
  {
    q: '運転で使う右脚も、ほぐしてもらえますか？',
    a: `はい。計${body70.minutes}分は${body70.breakdown}です。全身をひととおりほぐしたうえで、10分を右脚にあてることもできます。はじめにお伝えください。`,
  },
  {
    q: '高速道路を降りてから、寄ることはできますか？',
    a: `はい。${SHOP_INFO.interchange}です。着く時間に合わせて、公式WEB予約から時間を選んでください。`,
  },
  {
    q: '運転の合間に、短い時間だけ受けられますか？',
    a: `${body45.name}なら、ご予約の枠は約${body45.slotMinutes}分です。頭だけなら${head15.name}（ご予約の枠は約${head15.slotMinutes}分）もあります。`,
  },
]

const related = [
  { href: '/access', label: 'アクセス・地図', desc: '住所と地図、車での道順。' },
  { href: '/scene/parking', label: '車で来店する方へ', desc: '店舗前と店舗裏の駐車場について。' },
  { href: '/scene/night', label: '夜遅くに受けるなら', desc: '遅い時間に受けられるコースの目安。' },
  { href: '/symptom/lower-back', label: '腰・背中まわり', desc: '背中から腰を、うつ伏せでゆっくり。' },
  { href: '/area/kisarazu', label: '木更津から', desc: `${DRIVE_FROM.kisarazuStation.label}から車で${DRIVE_FROM.kisarazuStation.minutes}。` },
  { href: '/area/futtsu', label: '富津から', desc: `${DRIVE_FROM.aoboriStation.label}から車で${DRIVE_FROM.aoboriStation.minutes}。` },
]

export default function AfterDrivingPage() {
  return (
    <>
      {/* ===== ヒーロー ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: '部位・場面から選ぶ', href: '/symptom' }, { label: '車の運転・通勤のあと' }]} />
          <div className="mt-4 max-w-3xl">
            <p className="font-en text-xs tracking-widest uppercase text-brown-400 mb-3">After Driving</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800 leading-snug">
              車の運転・通勤のあとに、肩・腰・脚をほぐす
            </h1>
            <p className="mt-5 text-stone-700 text-sm leading-loose">
              ハンドルを握る腕と肩、座り続けた腰、ペダルを踏む脚。
              運転のあとに、使ったところを中心にほぐします。
              無料の駐車場があり、最終受付は{SHOP_INFO.lastOrder}です。
            </p>
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="営業のご案内">
              {facts.map((f) => (
                <li key={f} className="text-xs text-stone-700 border border-sand-300 bg-cream-50 px-3 py-1">
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <ReserveButton href={BMERIT_URL} label="空き状況を見る・予約する" cta="commute-fatigue-hero" />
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

      {/* ===== 写真 ===== */}
      <div className="bg-stone-900">
        <div className="max-w-7xl mx-auto grid grid-cols-2 gap-0.5">
          <div className="relative aspect-[4/3] overflow-hidden">
            <Image
              src="/LINE_ALBUM_もみほぐしMARISA_260615_28.jpg"
              alt="白い平屋の店舗と、店の前の駐車スペース。道路沿いに「もみほぐし marisa」の看板"
              fill
              sizes="(min-width: 1280px) 640px, 50vw"
              className="object-cover"
            />
          </div>
          <div className="relative aspect-[4/3] overflow-hidden">
            <Image
              src="/LINE_ALBUM_もみほぐしMARISA_260615_7.jpg"
              alt="うつ伏せの方の腰のあたりを、スタッフが両手のひらでほぐしている様子"
              fill
              sizes="(min-width: 1280px) 640px, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>

      {/* ===== こんな日に ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Scenes" ja="こんな日に" lead="運転のあとに寄るのは、たとえばこんな日です。" />
          <ul className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {scenes.map((s) => (
              <li key={s.title} className="border border-sand-200 bg-cream-50 p-6">
                <h3 className="text-sm font-medium text-stone-800 mb-2 tracking-wide">{s.title}</h3>
                <p className="text-sm text-stone-700 leading-loose">{s.desc}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ===== 車で来る日のために ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Parking & Access" ja="車で来る日のために" />
          <p className="mt-2 text-sm text-stone-700 leading-loose">{SHOP_INFO.parkingDetail}</p>
          <p className="mt-3 text-sm text-stone-700 leading-loose">{SHOP_INFO.landmark}</p>
          <h3 className="mt-8 text-sm font-medium text-stone-800 tracking-wide">車での時間の目安</h3>
          <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {driveFrom.map((d) => (
              <li key={d.label} className="flex items-baseline justify-between gap-4 border border-sand-200 bg-cream-50 px-5 py-3">
                <span className="text-sm text-stone-800">{d.label}から</span>
                <span className="text-sm text-stone-700">{d.minutes}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-stone-600">時間は道路の混み具合で前後します。</p>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm">
            <Link href="/access" className="text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500 transition-colors">
              アクセス・地図を見る
            </Link>
            <Link
              href="/scene/parking"
              className="text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500 transition-colors"
            >
              駐車場のくわしい案内
            </Link>
          </div>
        </div>
      </section>

      {/* ===== コース ===== */}
      <section className="py-16 lg:py-24 bg-cream-100">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Courses" ja="運転のあとなら、この3つ" />
          <p className="mt-2 max-w-3xl text-sm text-stone-700 leading-loose">
            帰り道に短めの時間で寄るなら、{body45.name}です。
            腰や脚まで全身をほぐすなら、計{body70.minutes}分（{body70.breakdown}）。サービスの10分は、腰や右脚にもあてられます。
            ペダルを踏む足の裏までほぐしたい日は、{footset90.name}（{footset90.breakdown}）を。
          </p>
          <div className="mt-10">
            <CourseCards ids={['body-45', 'body-70', 'footset-90']} cta="commute-fatigue-courses" />
          </div>
          <p className="mt-6 text-xs text-stone-600">
            ほかの時間・組み合わせは
            <Link href="/menu" className="mx-1 underline underline-offset-2 hover:text-brown-500">
              メニュー・料金
            </Link>
            から選べます。
          </p>
        </div>
      </section>

      {/* ===== 流れ・ほぐす場所 ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Flow" ja="施術の流れと、ほぐす場所" />
          <h3 className="mt-8 text-sm font-medium text-stone-800 tracking-wide">主にほぐす場所</h3>
          <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {areas.map((a) => (
              <li key={a.name} className="border border-sand-200 bg-cream-100 p-5">
                <p className="text-sm font-medium text-stone-800">{a.name}</p>
                <p className="mt-1 text-xs text-stone-700 leading-relaxed">{a.desc}</p>
              </li>
            ))}
          </ul>
          <h3 className="mt-12 text-sm font-medium text-stone-800 tracking-wide">当日の流れ</h3>
          <ol className="mt-4 space-y-4">
            {steps.map((s, i) => (
              <li key={s.title} className="flex gap-5 border border-sand-200 bg-cream-50 p-5">
                <span aria-hidden="true" className="font-en text-2xl text-brown-400 font-light shrink-0 leading-none pt-1">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <p className="text-sm font-medium text-stone-800 mb-1">{s.title}</p>
                  <p className="text-sm text-stone-700 leading-loose">{s.desc}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-sm text-stone-700 leading-loose">
            強さは途中でも変えられます。強めにしてほしい場所があれば、そのつど声をかけてください。
          </p>
        </div>
      </section>

      {/* ===== ご利用の前に ===== */}
      <section className="py-12 bg-cream-100">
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

      {/* ===== よくある質問 ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="FAQ" ja="運転のあとのよくある質問" />
          <dl className="mt-10 space-y-5">
            {faqs.map((f) => (
              <div key={f.q} className="border border-sand-200 bg-cream-50 p-6">
                <dt className="text-sm font-medium text-stone-800 tracking-wide">
                  <span aria-hidden="true" className="font-en text-brown-400 mr-2">
                    Q.
                  </span>
                  {f.q}
                </dt>
                <dd className="mt-3 pl-5 text-sm text-stone-700 leading-loose">{f.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <JsonLd data={faqSchema(faqs)} />

      {/* ===== あわせて読みたい ===== */}
      <section className="py-16 bg-sand-100">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Related" ja="あわせて読みたい" />
          <ul className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {related.map((r) => (
              <li key={r.href}>
                <Link
                  href={r.href}
                  className="group block h-full border border-sand-200 bg-cream-50 p-5 hover:border-brown-300 transition-colors"
                >
                  <span className="block text-sm font-medium text-stone-800 group-hover:text-brown-600 transition-colors">
                    {r.label} →
                  </span>
                  <span className="mt-1 block text-xs text-stone-600 leading-relaxed">{r.desc}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <BookingPanel cta="commute-fatigue-bottom" />
    </>
  )
}
