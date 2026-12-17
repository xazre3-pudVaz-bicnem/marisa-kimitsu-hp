import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import Breadcrumb from '@/components/ui/Breadcrumb'
import SectionHeader from '@/components/ui/SectionHeader'
import ReserveButton from '@/components/ui/ReserveButton'
import CourseCards from '@/components/sections/CourseCards'
import BookingPanel from '@/components/sections/BookingPanel'
import JsonLd from '@/components/seo/JsonLd'
import { BMERIT_URL, SHOP_INFO } from '@/lib/constants'
import { courseById, yen } from '@/data/menu'
import { faqSchema } from '@/lib/schema'

/*
 * 部位から選ぶ：目元・頭まわり（URL は前のページのまま）。ヘッドケア（ドライヘッドスパ）とヘッドセットの案内が中心。
 * ヘッドケアでほぐす場所は data/menu.ts の説明（頭皮・側頭部・首の付け根）の範囲で書く。
 * 体の変化や結果はうたわない（docs/content-rules.md）
 */

const PATH = '/symptom/eye-fatigue'

const head15 = courseById('head-15')
const head30 = courseById('head-30')
const headset60 = courseById('headset-60')
const headset90 = courseById('headset-90')
const headset120 = courseById('headset-120')

const TITLE = '目を使った日のヘッドケア｜MARISA 君津店'
const DESCRIPTION = `パソコンや運転で目を使った日に。髪を濡らさないドライの${head15.name} ${yen(head15.price)}から、もみほぐしと組み合わせたヘッドセットも。営業${SHOP_INFO.hours}・当日予約可。`

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ['パソコン作業 ヘッドケア', '目を使った日 ヘッドケア', 'ヘッドセット もみほぐし', '頭 ほぐす'],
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
    title: '画面を見続けた日',
    desc: 'メールや表計算、画面越しの打ち合わせ。目を閉じる時間がほしいと思った日に。',
  },
  {
    title: '細かい作業に集中した日',
    desc: '手元の作業や、数字を追う仕事。じっと一点を見る時間が長かった日に。',
  },
  {
    title: '夜道の運転が長かった日',
    desc: '暗い道や対向車のライトに、気を張ったまま帰ってきた日に。',
  },
  {
    title: '考えごとが多かった日',
    desc: '頭の中がずっと忙しかった一日の終わりに。何も考えずに横になる時間を。',
  },
  {
    title: '寝る前に、ひと息つきたい日',
    desc: `最終受付は${SHOP_INFO.lastOrder}。一日の終わりに、仰向けで目を閉じて過ごす時間を。`,
  },
]

const areas = [
  { name: '頭皮', desc: '頭全体を、両手で包むようにほぐします。' },
  { name: '側頭部', desc: '耳の上のあたり、頭の横の部分。' },
  { name: '首の付け根', desc: `${head30.name}では、首の付け根までほぐします。` },
  { name: '肩・首・背中（ヘッドセット）', desc: 'ヘッドセットでは、もみほぐしで肩・首・背中もほぐします。' },
]

const steps = [
  {
    title: '強さの好みをうかがいます',
    desc: '頭に触れられる強さの好みは、人それぞれです。やさしめか、しっかりめか、お聞かせください。',
  },
  {
    title: '髪は濡らしません',
    desc: '髪を濡らさない、ドライのケアです。髪を乾かす時間はかかりません。',
  },
  {
    title: '仰向けで、頭皮から側頭部へ',
    desc: '仰向けで横になり、目を閉じたまま。頭皮、側頭部、首の付け根へと、手と指でほぐします。',
  },
  {
    title: 'ヘッドセットは、もみほぐしと続けて',
    desc: 'ヘッドセットでは、肩・首・背中などのもみほぐしと、頭のケアを続けて受けられます。',
  },
  {
    title: '話さずに過ごしても大丈夫です',
    desc: '施術中に会話をするかどうかは、お好みで。静かに過ごしたい日は、そうお伝えください。',
  },
]

const faqs: { q: string; a: string }[] = [
  {
    q: 'ヘッドセットのヘッドケアは、何分ですか？',
    a: `${headset60.name}は、${headset60.breakdown}です。${headset90.name}は、${headset90.breakdown}です。${headset120.name}は、${headset120.breakdown}です。`,
  },
  {
    q: 'ヘッドケアは、どんな姿勢で受けますか？',
    a: '仰向けで横になって受けます。目は閉じたままで大丈夫です。ヘッドセットのもみほぐしでは、うつ伏せになることもあります。',
  },
  {
    q: '頭に触れる強さは、弱めにできますか？',
    a: 'できます。はじめに強さの好みをうかがい、途中でも変えます。触れてほしくない場所があれば、お伝えください。',
  },
  {
    q: `${head30.name}では、どこまでほぐしますか？`,
    a: `頭皮・側頭部から、首の付け根まで。ドライで、時間をかけてほぐします。${head15.name}は、頭のケアを短めに受けたい日のコースです。`,
  },
]

const related = [
  { href: '/guide/head-care', label: 'ヘッドケアとは', desc: 'ドライのヘッドケアについて、くわしく。' },
  { href: '/menu/head', label: 'ヘッドケアのメニュー', desc: `${head15.minutes}分・${head30.minutes}分の時間と料金。` },
  { href: '/menu/set', label: 'ヘッドセット・足つぼセット', desc: 'もみほぐしと頭のケアの組み合わせ。' },
  { href: '/symptom/stiff-shoulder', label: '肩・首まわり', desc: '首の付け根から、肩甲骨のまわりまで。' },
  { href: '/symptom/desk-work', label: 'デスクワークのあと', desc: '肩・首・背中から腕まで、まとめて。' },
  { href: '/scene/before-sleep', label: '寝る前の時間に', desc: '一日の終わりに、ひと息つく使い方。' },
]

export default function HeadCareScenePage() {
  return (
    <>
      {/* ===== ヒーロー ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: '部位・場面から選ぶ', href: '/symptom' }, { label: '目元・頭まわり' }]} />
          <div className="mt-4 max-w-3xl">
            <p className="font-en text-xs tracking-widest uppercase text-brown-400 mb-3">Head Care</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800 leading-snug">
              目を使った日に、頭まわりをほぐすヘッドケア
            </h1>
            <p className="mt-5 text-stone-700 text-sm leading-loose">
              パソコン、スマートフォン、夜の運転。目を使う時間が長かった日に。
              髪を濡らさないドライのヘッドケアで、頭皮から首の付け根までをほぐします。
            </p>
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="営業のご案内">
              {facts.map((f) => (
                <li key={f} className="text-xs text-stone-700 border border-sand-300 bg-cream-50 px-3 py-1">
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <ReserveButton href={BMERIT_URL} label="空き状況を見る・予約する" cta="eye-fatigue-hero" />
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
              src="/LINE_ALBUM_もみほぐしMARISA_260615_25.jpg"
              alt="仰向けで目元にタオルをかけた方の頭を、スタッフが両手で包むようにほぐしている様子"
              fill
              sizes="(min-width: 1280px) 640px, 50vw"
              className="object-cover"
            />
          </div>
          <div className="relative aspect-[4/3] overflow-hidden">
            <Image
              src="/LINE_ALBUM_もみほぐしMARISA_260615_26.jpg"
              alt="仰向けの方の肩の上に、スタッフがタオルの上から両手をあてている様子"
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
          <SectionHeader en="Scenes" ja="こんな日に" lead="頭まわりのケアを足したくなるのは、こんな日です。" />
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

      {/* ===== コース ===== */}
      <section className="py-16 lg:py-24 bg-cream-100">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Courses" ja="頭まわりをほぐすなら、この4つ" />
          <p className="mt-2 max-w-3xl text-sm text-stone-700 leading-loose">
            頭まわりだけを短めにほぐすなら{head15.name}、首の付け根まで時間をかけるなら{head30.name}です。
            肩・首・背中のもみほぐしと続けて受けたい日は、{headset60.name}（{headset60.breakdown}）。
            全身もほぐしたい日は、{headset90.name}（{headset90.breakdown}）を選べます。
          </p>
          <div className="mt-10">
            <CourseCards ids={['head-15', 'head-30', 'headset-60', 'headset-90']} columns={2} cta="eye-fatigue-courses" />
          </div>
          <p className="mt-6 text-xs text-stone-600">
            {headset120.name}など、ほかの組み合わせは
            <Link href="/menu/set" className="mx-1 underline underline-offset-2 hover:text-brown-500">
              セットコース
            </Link>
            から選べます。
          </p>
        </div>
      </section>

      {/* ===== 流れ・ほぐす場所 ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Flow" ja="ヘッドケアの流れと、ほぐす場所" />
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
        </div>
      </section>

      {/* ===== ヘッドケアの前に ===== */}
      <section className="py-14 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Before Your Visit" ja="ヘッドケアの前に" />
          <ul className="mt-2 list-disc pl-5 space-y-2 text-sm text-stone-700 leading-loose">
            <li>メガネやヘアピン、髪留めは、横になる前に外しておくとスムーズです。</li>
            <li>お着替えは店内に用意しています。ヘッドセットの日も、手ぶらでお越しください。</li>
          </ul>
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
          <SectionHeader en="FAQ" ja="ヘッドケアのよくある質問" />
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

      <BookingPanel cta="eye-fatigue-bottom" />
    </>
  )
}
