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
 * 部位から選ぶ：腰・背中まわり（URL は前のページのまま）。
 * ほぐす部位・場面・当日の流れで書き、体の変化や結果はうたわない（docs/content-rules.md）。
 * 料金・分数・営業時間は data/menu.ts と lib/constants.ts から読む
 */

const PATH = '/symptom/lower-back'

const body45 = courseById('body-45')
const body70 = courseById('body-70')
const body100 = courseById('body-100')
const footset90 = courseById('footset-90')

const TITLE = '腰・背中まわりのもみほぐし｜MARISA 君津店'
const DESCRIPTION = `背中から腰、お尻の上のあたりまでを、うつ伏せでほぐすコースと当日の流れ。${body45.name} ${yen(body45.price)}から、全身の計${body70.minutes}分・計${body100.minutes}分も。営業${SHOP_INFO.hours}・当日予約可。`

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ['腰 背中 もみほぐし', '背中 ほぐす', '腰まわり もみほぐし 君津', 'うつ伏せ もみほぐし', 'もみほぐし 100分'],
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
    title: '一日じゅう座っていた日',
    desc: '会議や長い移動で、ほとんど席を立たなかった日。立ち上がるときに、つい腰に手をあてた日に。',
  },
  {
    title: '立ったりかがんだりが多かった日',
    desc: '介護や保育、品出しの仕事。体を起こしたりかがめたりを、何度もくり返した日に。',
  },
  {
    title: '庭や畑の手入れをした日',
    desc: '草取りや植え替えで、前かがみの姿勢が長かった日に。',
  },
  {
    title: '片づけや荷物運びをした日',
    desc: '大掃除や模様替え、仕事での搬入。いつもより体を使った日に。',
  },
  {
    title: '同じ姿勢で過ごした休日',
    desc: 'ソファで映画を観たり、ゲームをしたり。背中を伸ばしたくなる休日の夕方に。',
  },
]

const workStyles = [
  { name: '座り仕事の日', desc: `背中から腰を中心に。計${body70.minutes}分の10分を、腰にあてる選び方も。` },
  { name: '立ち仕事の日', desc: `腰に加えて足裏も、という日は${footset90.name}（${footset90.breakdown}）。` },
  { name: '体を使う仕事の日', desc: `全身に時間をかけるなら、計${body100.minutes}分を。` },
]

const areas = [
  { name: '背中の上のほう', desc: '肩甲骨の下から、背骨の両わきにかけて。' },
  { name: '背中の真ん中', desc: '前腕をあて、体重をかけるようにほぐすこともあります。' },
  { name: '腰のまわり', desc: '腰の両側から横にかけて、手のひらと指で。' },
  { name: 'お尻の上のあたり', desc: 'ご希望があれば、腰の下まで続けてほぐします。' },
]

const steps = [
  {
    title: 'ほぐしたい場所と、強さの好みをうかがいます',
    desc: '「腰の右側」「背中の真ん中あたり」など、大まかで大丈夫です。',
  },
  {
    title: 'お着替えをして、うつ伏せに',
    desc: 'お着替えを用意しています。うつ伏せのとき、胸の下にクッションを入れることがあります。',
  },
  {
    title: '背中から腰へ',
    desc: '肩甲骨の下から背骨の両わき、腰のまわりへ。手のひらや前腕を使ってほぐします。',
  },
  {
    title: 'お尻の上のあたりまで',
    desc: 'ご希望があれば、腰の下からお尻の上のあたりまで続けます。触れてほしくない場所は、遠慮なくお伝えください。',
  },
  {
    title: '10分を、腰・背中まわりに',
    desc: '計70分・計100分のコースには、お好きな部位に使える10分がついています。その10分を腰・背中まわりに、とお伝えください。',
  },
]

const tellUs = [
  'うつ伏せの姿勢が苦手かどうか',
  '腰の左右どちらが気になるか',
  '座り仕事か、立ち仕事か',
  '触れてほしくない場所があるか',
]

const faqs: { q: string; a: string }[] = [
  {
    q: '腰・背中を中心にするなら、何分のコースがいいですか？',
    a: `短めにほぐすなら${body45.name}です。脚や肩までひととおりほぐしたうえで、10分を腰・背中にあてたいなら計${body70.minutes}分。時間に余裕がある日は計${body100.minutes}分も選べます。`,
  },
  {
    q: 'お尻のまわりもほぐしてもらえますか？',
    a: 'ご希望があれば、腰の下からお尻の上のあたりまで続けてほぐします。触れてほしくない部位があれば、はじめにお伝えください。',
  },
  {
    q: 'うつ伏せが苦手です。ほかの体勢でも受けられますか？',
    a: 'はじめにお伝えください。クッションの位置を変えたり、途中で仰向けにしたりと、できる範囲で合わせます。',
  },
  {
    q: '腰を強めにほぐしてほしいときは？',
    a: 'はじめに「腰は強め」とお伝えください。強さは途中でも変えられるので、そのつど声をかけていただければ合わせます。',
  },
]

const related = [
  { href: '/symptom/stiff-shoulder', label: '肩・首まわり', desc: '首の付け根から、肩甲骨のまわりまで。' },
  { href: '/symptom/leg-fatigue', label: '脚・足裏', desc: '立ち仕事や歩いた日に、足つぼを。' },
  { href: '/symptom/commute-fatigue', label: '車の運転・通勤のあと', desc: 'シートに長く座っていた日に。' },
  { href: '/menu/body-care', label: 'もみほぐしのメニュー', desc: '時間ごとの料金と、10分のサービスについて。' },
  { href: '/guide/after-care', label: '施術のあとの過ごし方', desc: '受けたあと、その日の過ごし方について。' },
  { href: '/guide/course-selection', label: 'コースの選び方', desc: '時間と、ほぐす範囲から選ぶ考え方。' },
]

export default function BackWaistPage() {
  return (
    <>
      {/* ===== ヒーロー ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: '部位・場面から選ぶ', href: '/symptom' }, { label: '腰・背中まわり' }]} />
          <div className="mt-4 max-w-3xl">
            <p className="font-en text-xs tracking-widest uppercase text-brown-400 mb-3">{'Back & Waist'}</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800 leading-snug">
              腰・背中まわりを、うつ伏せでゆっくりほぐす
            </h1>
            <p className="mt-5 text-stone-700 text-sm leading-loose">
              座りっぱなしの日も、立ちっぱなしの日もある一週間。
              背中から腰、お尻の上のあたりまでを、手のひらでゆっくりほぐします。
            </p>
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="営業のご案内">
              {facts.map((f) => (
                <li key={f} className="text-xs text-stone-700 border border-sand-300 bg-cream-50 px-3 py-1">
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <ReserveButton href={BMERIT_URL} label="空き状況を見る・予約する" cta="lower-back-hero" />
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
              src="/LINE_ALBUM_もみほぐしMARISA_260615_8.jpg"
              alt="うつ伏せの方の腰のあたりを、スタッフが両手の指でほぐしている様子"
              fill
              sizes="(min-width: 1280px) 640px, 50vw"
              className="object-cover"
            />
          </div>
          <div className="relative aspect-[4/3] overflow-hidden">
            <Image
              src="/LINE_ALBUM_もみほぐしMARISA_260615_11.jpg"
              alt="うつ伏せの方の背中に、スタッフが前腕をあててほぐしている様子"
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
          <SectionHeader en="Scenes" ja="こんな日に" lead="背中や腰に、つい手をあてたくなる。そんな日の例です。" />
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
          <SectionHeader en="Courses" ja="腰・背中まわりを中心にするなら、この3つ" />
          <p className="mt-2 max-w-3xl text-sm text-stone-700 leading-loose">
            腰・背中を中心に、短めの時間でほぐすなら{body45.name}。
            全身をひととおりほぐしたうえで、10分を腰・背中にあてるなら計{body70.minutes}分です。
            時間に余裕がある日は、{body100.breakdown}の計{body100.minutes}分を選べます。
          </p>
          <div className="mt-10">
            <CourseCards ids={['body-45', 'body-70', 'body-100']} cta="lower-back-courses" />
          </div>
          <div className="mt-12 max-w-3xl">
            <h3 className="text-sm font-medium text-stone-800 tracking-wide">仕事の形から選ぶなら</h3>
            <dl className="mt-4 divide-y divide-sand-200 border-y border-sand-200">
              {workStyles.map((w) => (
                <div key={w.name} className="py-4 sm:flex sm:gap-6">
                  <dt className="text-sm font-medium text-stone-800 sm:w-36 shrink-0">{w.name}</dt>
                  <dd className="mt-1 sm:mt-0 text-sm text-stone-700 leading-relaxed">{w.desc}</dd>
                </div>
              ))}
            </dl>
          </div>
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
            強さは、うかがった好みから始めます。強すぎる・物足りないと感じたら、そのつどお伝えください。
          </p>
          <div className="mt-10 border border-sand-200 bg-sand-100 p-6">
            <h3 className="text-sm font-medium text-stone-800 mb-3">はじめに伝えていただくと、進めやすいこと</h3>
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-stone-700 leading-relaxed">
              {tellUs.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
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
          <SectionHeader en="FAQ" ja="腰・背中まわりのよくある質問" />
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

      <BookingPanel cta="lower-back-bottom" />
    </>
  )
}
