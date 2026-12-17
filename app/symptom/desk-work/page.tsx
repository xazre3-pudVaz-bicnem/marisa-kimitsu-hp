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
 * 場面から選ぶ：デスクワークのあと（URL は前のページのまま）。
 * オーナーの指示で、このページのタイトル・見出し・本文には地名を書かない。
 * ほぐす部位と流れで書き、体の変化や結果はうたわない（docs/content-rules.md）
 */

const PATH = '/symptom/desk-work'

const body45 = courseById('body-45')
const body70 = courseById('body-70')
const headset60 = courseById('headset-60')
const headset90 = courseById('headset-90')

const TITLE = 'デスクワークのあとのもみほぐし｜MARISA'
const DESCRIPTION = `パソコンに向かう一日のあとに、肩・首・背中・腕まわりを中心にほぐすコースと流れ。全身の計${body70.minutes}分や、頭のケアを足す${headset60.name} ${yen(headset60.price)}も。営業${SHOP_INFO.hours}・当日予約可。`

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ['デスクワーク もみほぐし', 'パソコン作業 肩 首 ほぐす', '仕事帰り もみほぐし', 'デスクワーク 腕 ほぐす', 'ヘッドセット 60分'],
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
    title: '会議と資料づくりが続いた日',
    desc: '画面と資料を行き来して、気づけば夕方。椅子から立つ回数が少なかった日に。',
  },
  {
    title: '締め切り前で、集中が続いた日',
    desc: '肩に力が入ったまま、キーボードに向かい続けた日に。',
  },
  {
    title: 'マウスを持つ腕を使い続けた日',
    desc: 'クリックとスクロールを何時間も。ひじから二の腕まで、同じ腕を使い続けた日に。',
  },
  {
    title: '在宅勤務で、ほとんど外に出なかった日',
    desc: '自宅の机で、一日じゅう画面に向かった日に。仕事を終えたら、外に出るついでに。',
  },
  {
    title: '残業で、帰りが遅くなった日',
    desc: `最終受付は${SHOP_INFO.lastOrder}です。残業のあと、帰り道に寄る選び方もあります。`,
  },
]

const areas = [
  { name: '首の付け根と肩', desc: '首の後ろから、肩の上まで。' },
  { name: '肩甲骨のまわり', desc: '腕を後ろに引きながら、肩甲骨の内側に手をあてることもあります。' },
  { name: '肩から二の腕', desc: '仰向けで腕を持ちながら、肩から二の腕へ。' },
  { name: '背中から腰', desc: '座っている時間が長かった日は、背中の下のほうや腰のまわりもあわせて。' },
]

const steps = [
  {
    title: '仕事の様子をうかがいます',
    desc: 'パソコンに向かっていた時間や、マウスを持つ手がどちらか。わかる範囲で教えてください。',
  },
  {
    title: 'お着替え',
    desc: 'お着替えを用意しています。スーツや仕事着のまま、お越しください。',
  },
  {
    title: 'うつ伏せで、首から背中・腰へ',
    desc: '首の付け根から肩、肩甲骨のまわり、背中、腰へと順にほぐします。',
  },
  {
    title: '仰向けで、肩から二の腕を',
    desc: '仰向けになり、腕を持ちながら肩から二の腕をほぐすこともあります。',
  },
  {
    title: '10分を、肩や腕に',
    desc: '計70分・計100分の10分は、肩・首や、マウスを持つ腕にもあてられます。はじめにお伝えください。',
  },
]

const tips = [
  '1時間に一度は席を立って、飲み物を取りに行くなど、小さな区切りをつくる。',
  '終業の時間を先に決めて、そのあとの予定を入れておく。',
  'もみほぐしの予約を、仕事を切り上げる目印にする。',
]

const faqs: { q: string; a: string }[] = [
  {
    q: 'マウスを使う側の腕も、ほぐしてもらえますか？',
    a: 'はい。仰向けのときに、腕を持ちながら肩から二の腕をほぐすことがあります。マウスを持つ手がどちらか、はじめにお伝えください。',
  },
  {
    q: 'パソコン作業のあと、頭まで続けてほぐせるコースはありますか？',
    a: `はい、ヘッドセットです。肩・首・背中を中心にするなら${headset60.name}（${headset60.breakdown}）。全身もほぐすなら${headset90.name}（${headset90.breakdown}）。ヘッドケアは、髪を濡らさないドライのケアです。`,
  },
  {
    q: `計${body70.minutes}分と${headset60.name}は、どう違いますか？`,
    a: `計${body70.minutes}分は${body70.breakdown}で、全身をひととおりほぐします。${headset60.name}は${headset60.breakdown}で、肩・首・背中のもみほぐしに頭のケアが加わります。`,
  },
  {
    q: '在宅勤務の日の昼間にも、受けられますか？',
    a: `はい。営業は${SHOP_INFO.openTime}からで、昼間の時間帯もご予約いただけます。${body45.name}なら、ご予約の枠は約${body45.slotMinutes}分です。`,
  },
]

const related = [
  { href: '/symptom/stiff-shoulder', label: '肩・首まわり', desc: '首の付け根から肩甲骨のまわりを中心に。' },
  { href: '/symptom/eye-fatigue', label: '目元・頭まわり', desc: '画面を見続けた日に、ドライのヘッドケアを。' },
  { href: '/scene/after-work', label: '仕事帰りに', desc: '仕事を終えてから寄る使い方。' },
  { href: '/scene/night', label: '夜遅くに受けるなら', desc: '残業のあとに。遅い時間に受けられるコースの目安。' },
  { href: '/menu/set', label: 'ヘッドセット・足つぼセット', desc: 'もみほぐしに、頭や足裏のケアを組み合わせる。' },
  { href: '/guide/course-selection', label: 'コースの選び方', desc: '時間と、ほぐす範囲から選ぶ考え方。' },
]

export default function DeskWorkPage() {
  return (
    <>
      {/* ===== ヒーロー ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: '部位・場面から選ぶ', href: '/symptom' }, { label: 'デスクワークのあと' }]} />
          <div className="mt-4 max-w-3xl">
            <p className="font-en text-xs tracking-widest uppercase text-brown-400 mb-3">After Desk Work</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800 leading-snug">
              デスクワークのあとに、肩・首・背中・腕をほぐす
            </h1>
            <p className="mt-5 text-stone-700 text-sm leading-loose">
              パソコンに向かい続けた一日の終わりに。
              肩・首から背中、マウスを持つ腕まで、座り仕事で使ったところを中心にほぐします。
            </p>
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="営業のご案内">
              {facts.map((f) => (
                <li key={f} className="text-xs text-stone-700 border border-sand-300 bg-cream-50 px-3 py-1">
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <ReserveButton href={BMERIT_URL} label="空き状況を見る・予約する" cta="desk-work-hero" />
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
              src="/LINE_ALBUM_もみほぐしMARISA_260615_15.jpg"
              alt="仰向けの方の腕を持ちながら、スタッフが肩から二の腕をほぐしている様子"
              fill
              sizes="(min-width: 1280px) 640px, 50vw"
              className="object-cover"
            />
          </div>
          <div className="relative aspect-[4/3] overflow-hidden">
            <Image
              src="/LINE_ALBUM_もみほぐしMARISA_260615_13.jpg"
              alt="うつ伏せの方の腕を後ろに引きながら、肩甲骨のまわりに手をあてている様子"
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
          <SectionHeader en="Scenes" ja="こんな日に" lead="デスクワークのあとに寄るのは、たとえばこんな日です。" />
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
          <SectionHeader en="Courses" ja="デスクワークのあとなら、この3つ" />
          <p className="mt-2 max-w-3xl text-sm text-stone-700 leading-loose">
            肩・首・背中から腕まで、全身をひととおりほぐすなら計{body70.minutes}分（{body70.breakdown}）。
            10分は、肩や腕にあてられます。
            画面を見続けた日に頭までほぐしたいなら、{headset60.name}（{headset60.breakdown}）。
            もみほぐしの時間も長くとりたい日は、{headset90.name}（{headset90.breakdown}）です。
          </p>
          <div className="mt-10">
            <CourseCards ids={['body-70', 'headset-60', 'headset-90']} cta="desk-work-courses" />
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
            強さは途中でも変えられます。右と左で強さを変えたいときも、声をかけてください。
          </p>
        </div>
      </section>

      {/* ===== 仕事の合間に ===== */}
      <section className="py-14 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Small Habits" ja="仕事に区切りをつける、小さな工夫" />
          <ul className="mt-2 list-disc pl-5 space-y-2 text-sm text-stone-700 leading-loose">
            {tips.map((t) => (
              <li key={t}>{t}</li>
            ))}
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
          <SectionHeader en="FAQ" ja="デスクワークのあとのよくある質問" />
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

      <BookingPanel cta="desk-work-bottom" />
    </>
  )
}
