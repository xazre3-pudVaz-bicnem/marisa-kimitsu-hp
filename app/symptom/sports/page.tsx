import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import Breadcrumb from '@/components/ui/Breadcrumb'
import SectionHeader from '@/components/ui/SectionHeader'
import ReserveButton from '@/components/ui/ReserveButton'
import CourseCards from '@/components/sections/CourseCards'
import BookingPanel from '@/components/sections/BookingPanel'
import JsonLd from '@/components/seo/JsonLd'
import { BMERIT_URL, SHOP_INFO, SITE_NAME } from '@/lib/constants'
import { courseById, yen } from '@/data/menu'
import { faqSchema } from '@/lib/schema'

/*
 * 場面から選ぶ：運動・スポーツのあと（URL は前のページのまま）。
 * オーナーの指示で、このページのタイトル・見出し・本文には地名を書かない。
 * 使った部位を中心にほぐす案内だけを書き、体の変化・回復・成績はうたわない（docs/content-rules.md）
 */

const PATH = '/symptom/sports'

const body70 = courseById('body-70')
const body100 = courseById('body-100')
const footset90 = courseById('footset-90')

const TITLE = '運動・スポーツのあとのもみほぐし｜MARISA'
const DESCRIPTION = `ランニングやゴルフ、ジムなど体を動かした日に、脚・腰・肩まわりを中心にほぐすコースと流れ。計${body70.minutes}分・計${body100.minutes}分や、足裏までの${footset90.name} ${yen(footset90.price)}も。営業${SHOP_INFO.hours}・当日予約可。`

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ['運動のあと もみほぐし', 'スポーツ もみほぐし', 'ランニング 脚 ほぐす', 'ゴルフ 肩 腰 ほぐす', '足つぼセット 90分'],
  openGraph: {
    siteName: SITE_NAME,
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
    title: 'ランニングやウォーキングの日',
    desc: '長い距離を走った日や、たくさん歩いた日に。太ももやふくらはぎ、足の裏まで。',
  },
  {
    title: 'ゴルフの練習やラウンドの日',
    desc: 'くり返しクラブを振った日に。腰や肩、腕まわりを中心に。',
  },
  {
    title: 'ジムでトレーニングをした日',
    desc: 'マシンやウエイトで体を動かした日に。その日に使った部位をお伝えください。',
  },
  {
    title: 'チームスポーツの週末',
    desc: '野球やサッカー、バレーボールなど。試合や練習を終えた日に。',
  },
  {
    title: '子どもの試合や行事に付き添った日',
    desc: '応援で立ちっぱなし。荷物運びや送り迎えも重なった日に。',
  },
]

const areas = [
  { name: '太もも・ふくらはぎ', desc: '走る・歩く・踏み込む。脚の裏側を、うつ伏せでほぐします。' },
  { name: '腰・お尻の上', desc: 'スイングなど、体をひねる動きが多かった日に。' },
  { name: '肩・腕', desc: '仰向けで腕を持ち上げながら、肩のまわりをほぐすこともあります。' },
  { name: '足裏（足つぼセット）', desc: '走った日や歩いた日に。足つぼセットで、足裏のケアを。' },
]

const steps = [
  {
    title: 'どんな運動をしたか、うかがいます',
    desc: '種目と、どのくらい体を動かしたか。とくに使った部位も教えてください。',
  },
  {
    title: 'お着替え',
    desc: 'お着替えを用意しています。運動の道具など、大きな荷物があるときはお知らせください。',
  },
  {
    title: 'うつ伏せで、脚・腰・背中を',
    desc: 'ふくらはぎや太ももの裏、腰、背中を、うつ伏せでほぐします。',
  },
  {
    title: '仰向けで、肩と腕を',
    desc: '仰向けになり、腕を持ち上げながら肩のまわりをほぐすこともあります。',
  },
  {
    title: '10分を、よく使った部位に',
    desc: '計70分・計100分の10分は、その日によく使った部位にあてられます。',
  },
]

const faqs: { q: string; a: string }[] = [
  {
    q: 'ゴルフのあと、腰と肩を中心にほぐしてもらえますか？',
    a: `はい。はじめにお伝えいただければ、腰と肩を中心にほぐします。計${body70.minutes}分なら、10分を腰や肩にあてることもできます。`,
  },
  {
    q: 'ランニングのあと、脚を中心にほぐしてもらえますか？',
    a: `はい。太ももやふくらはぎを中心にほぐします。足の裏まで受けたい日は、${footset90.name}（${footset90.breakdown}）もあります。`,
  },
  {
    q: 'けがをしている部位があるときは、どうすればいいですか？',
    a: 'おけがのある方は、お断りする場合があります。ご予約の前に、お電話でご相談ください。',
  },
]

const related = [
  { href: '/symptom/leg-fatigue', label: '脚・足裏', desc: '足つぼと足つぼセットで、足裏からふくらはぎへ。' },
  { href: '/symptom/lower-back', label: '腰・背中まわり', desc: '背中から腰を、うつ伏せでゆっくり。' },
  { href: '/symptom/fatigue', label: '全身をほぐしたい日', desc: `計${body70.minutes}分・計${body100.minutes}分と、長めのコース。` },
  { href: '/menu/body-care', label: 'もみほぐしのメニュー', desc: '時間ごとの料金と、10分のサービスについて。' },
  { href: '/guide/after-care', label: '施術のあとの過ごし方', desc: '受けたあとの過ごし方について。' },
  { href: '/scene/holiday', label: '休日にゆっくり', desc: '試合や練習のない休日の使い方。' },
]

export default function AfterSportsPage() {
  return (
    <>
      {/* ===== ヒーロー ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: '部位・場面から選ぶ', href: '/symptom' }, { label: '運動・スポーツのあと' }]} />
          <div className="mt-4 max-w-3xl">
            <p className="font-en text-xs tracking-widest uppercase text-brown-400 mb-3">After Sports</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800 leading-snug">
              運動・スポーツのあとに、使った部位をほぐす
            </h1>
            <p className="mt-5 text-stone-700 text-sm leading-loose">
              走った日、クラブを振った日、重りを持ち上げた日。
              体を動かしたあとに、よく使った部位を中心にほぐします。
              どこを使ったか、はじめに教えてください。
            </p>
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="営業のご案内">
              {facts.map((f) => (
                <li key={f} className="text-xs text-stone-700 border border-sand-300 bg-cream-50 px-3 py-1">
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <ReserveButton href={BMERIT_URL} label="空き状況を見る・予約する" cta="sports-hero" />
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
              src="/LINE_ALBUM_もみほぐしMARISA_260615_14.jpg"
              alt="仰向けの方の腕を持ち上げ、スタッフが肩のまわりをほぐしている様子"
              fill
              sizes="(min-width: 1280px) 640px, 50vw"
              className="object-cover"
            />
          </div>
          <div className="relative aspect-[4/3] overflow-hidden">
            <Image
              src="/LINE_ALBUM_もみほぐしMARISA_260615_6.jpg"
              alt="施術ベッドでうつ伏せになった方の腰のあたりを、スタッフが両手でほぐしている様子"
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
          <SectionHeader en="Scenes" ja="こんな日に" lead="運動のあとに寄るのは、たとえばこんな日です。" />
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
          <SectionHeader en="Courses" ja="運動のあとなら、この3つ" />
          <p className="mt-2 max-w-3xl text-sm text-stone-700 leading-loose">
            全身をひととおりほぐし、10分をよく使った部位にあてるなら計{body70.minutes}分（{body70.breakdown}）。
            脚も腰も肩も、と使った部位が多い日は計{body100.minutes}分（{body100.breakdown}）。
            足の裏までほぐしたい日は、{footset90.name}（{footset90.breakdown}）を。
          </p>
          <div className="mt-10">
            <CourseCards ids={['body-70', 'body-100', 'footset-90']} cta="sports-courses" />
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
            強さは途中でも変えられます。今日は避けてほしい部位があれば、はじめに教えてください。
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
          <SectionHeader en="FAQ" ja="運動のあとのよくある質問" />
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

      <BookingPanel cta="sports-bottom" />
    </>
  )
}
