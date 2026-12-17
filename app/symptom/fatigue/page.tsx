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
 * 場面から選ぶ：全身をほぐしたい日（URL は前のページのまま）。計70分・計100分・120分の選び方。
 * 体の変化や結果はうたわない（docs/content-rules.md）。分数・予約の枠・料金は data/menu.ts から読む
 */

const PATH = '/symptom/fatigue'

const body70 = courseById('body-70')
const body100 = courseById('body-100')
const body120 = courseById('body-120')
const headset90 = courseById('headset-90')
const footset90 = courseById('footset-90')

const TITLE = '全身をほぐしたい日のもみほぐし｜MARISA 君津店'
const DESCRIPTION = `首・肩・背中・腰・脚まで、全身をひととおりほぐすコースの選び方。計${body70.minutes}分・計${body100.minutes}分と、${body120.minutes}分 ${yen(body120.price)}のロングコース。営業${SHOP_INFO.hours}・当日予約可。`

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ['全身 もみほぐし 君津', 'もみほぐし 120分', 'もみほぐし 100分', '全身 ほぐす', 'ロングコース もみほぐし'],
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
    title: '1週間の終わり',
    desc: '金曜の夜や、休みの前の日。長めのコースで、ゆっくり時間をとりたい日に。',
  },
  {
    title: 'どこを、と決められない日',
    desc: '肩も腰も脚も、と思う日に。全身をひととおりほぐすところから始めます。',
  },
  {
    title: 'まとまった時間がとれた休日',
    desc: `予定のない休日に。${body120.minutes}分のコースで、時間を気にせず過ごす選び方も。`,
  },
  {
    title: '忙しい時期がひと段落した日',
    desc: '繁忙期や行事の準備が終わった日に。自分のための時間を取り戻したい日に。',
  },
]

const areas = [
  { name: '首・肩', desc: '首の付け根から肩、肩甲骨のまわりへ。' },
  { name: '背中・腰', desc: '背骨の両わきから腰へ。手のひらや前腕で。' },
  { name: '脚', desc: '太ももの裏から、ふくらはぎへ。' },
  { name: '腕', desc: '仰向けのとき、腕を持ちながらほぐすことがあります。' },
]

const steps = [
  {
    title: 'その日の過ごし方と、強さの好みをうかがいます',
    desc: 'デスクワーク、立ち仕事、運転など。わかる範囲で教えてください。時間の配分の参考にします。',
  },
  {
    title: 'お着替え',
    desc: 'お着替えを用意しています。荷物は少なめで大丈夫です。',
  },
  {
    title: 'うつ伏せで、背中側をひととおり',
    desc: '首・肩・背中・腰、そして脚へ。うつ伏せで、背中側を順にほぐします。',
  },
  {
    title: '仰向けで、腕と首すじを',
    desc: '仰向けになり、腕や肩、首すじをほぐすこともあります。',
  },
  {
    title: '10分を、いちばんほぐしたい部位に',
    desc: '計70分・計100分の10分は、全身のなかで、いちばんほぐしたい部位に。決まっていなければ、その場で相談して決めましょう。',
  },
]

const faqs: { q: string; a: string }[] = [
  {
    q: '全身のコースで、ほぐさない部位を選べますか？',
    a: '選べます。触れてほしくない部位や、今日は外したい部位があれば、はじめにお伝えください。その分の時間は、ほかの部位にあてます。',
  },
  {
    q: '全身のコースでも、1か所を重点的にほぐしてもらえますか？',
    a: `はい。計${body70.minutes}分・計${body100.minutes}分なら、サービスの10分をその部位にあてられます。${body120.minutes}分のコースでも、重点的にほぐしたい部位をはじめにお伝えください。`,
  },
  {
    q: '全身のもみほぐしと、ヘッドセット・足つぼセットは、どう選べばいいですか？',
    a: `全身のもみほぐしだけなら、計${body70.minutes}分・計${body100.minutes}分・${body120.minutes}分から。頭のケアも受けたい日は、${headset90.name}（${headset90.breakdown}）。足裏も受けたい日は、${footset90.name}（${footset90.breakdown}）があります。`,
  },
  {
    q: '夜に長いコースを受けたいときは？',
    a: `営業は${SHOP_INFO.hours}です。長いコースを受けられる時間と空き状況は、公式WEB予約の画面でご確認ください。わからないときは、お電話でおたずねください。`,
  },
]

const related = [
  { href: '/menu/body-care', label: 'もみほぐしのメニュー', desc: '時間ごとの料金と、10分のサービスについて。' },
  { href: '/menu/set', label: 'ヘッドセット・足つぼセット', desc: '全身に、頭や足裏のケアを組み合わせる。' },
  { href: '/scene/holiday', label: '休日にゆっくり', desc: 'まとまった時間がとれる日の使い方。' },
  { href: '/scene/night', label: '夜遅くに受けるなら', desc: '遅い時間に受けられるコースの目安。' },
  { href: '/guide/frequency', label: '通う間隔の考え方', desc: '次に来る日の決め方について。' },
  { href: '/guide/course-selection', label: 'コースの選び方', desc: '時間と、ほぐす範囲から選ぶ考え方。' },
]

export default function FullBodyPage() {
  return (
    <>
      {/* ===== ヒーロー ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: '部位・場面から選ぶ', href: '/symptom' }, { label: '全身をほぐしたい日' }]} />
          <div className="mt-4 max-w-3xl">
            <p className="font-en text-xs tracking-widest uppercase text-brown-400 mb-3">Full Body</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800 leading-snug">
              全身をほぐしたい日は、{body70.minutes}分・{body100.minutes}分・{body120.minutes}分から
            </h1>
            <p className="mt-5 text-stone-700 text-sm leading-loose">
              どこか1か所ではなく、全身をひととおりほぐしたい。そんな日のためのコースです。
              時間の長さと、10分のサービスの使い方で選べます。
            </p>
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="営業のご案内">
              {facts.map((f) => (
                <li key={f} className="text-xs text-stone-700 border border-sand-300 bg-cream-50 px-3 py-1">
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <ReserveButton href={BMERIT_URL} label="空き状況を見る・予約する" cta="fatigue-hero" />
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
              src="/LINE_ALBUM_もみほぐしMARISA_260615_5.jpg"
              alt="施術ベッドでうつ伏せになった方の背中を、スタッフが両手でほぐしている様子"
              fill
              sizes="(min-width: 1280px) 640px, 50vw"
              className="object-cover"
            />
          </div>
          <div className="relative aspect-[4/3] overflow-hidden">
            <Image
              src="/LINE_ALBUM_もみほぐしMARISA_260615_12.jpg"
              alt="うつ伏せの方の背中に、スタッフが手を組んで前腕をあてている様子"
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
          <SectionHeader en="Scenes" ja="こんな日に" lead="全身のコースを選ぶのは、たとえばこんな日です。" />
          <ul className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-5">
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
          <SectionHeader en="Courses" ja="全身をほぐすなら、この3つ" />
          <p className="mt-2 max-w-3xl text-sm text-stone-700 leading-loose">
            全身をひととおりほぐすなら計{body70.minutes}分（{body70.breakdown}）。
            全身に時間をかけたい日は計{body100.minutes}分（{body100.breakdown}）。
            時計を気にせず過ごしたい日は、{body120.minutes}分のロングコースを。
          </p>
          <div className="mt-10">
            <CourseCards ids={['body-70', 'body-100', 'body-120']} cta="fatigue-courses" />
          </div>
          <div className="mt-12 max-w-3xl border border-sand-200 bg-cream-50 p-6">
            <h3 className="text-sm font-medium text-stone-800 tracking-wide">帰りの時間から選ぶ</h3>
            <p className="mt-3 text-sm text-stone-700 leading-loose">
              ご予約の枠の目安は、計{body70.minutes}分で約{body70.slotMinutes}分、計{body100.minutes}分で約
              {body100.slotMinutes}分、{body120.minutes}分で約{body120.slotMinutes}分です。
              お着替えとご相談の時間を含みます。このあとの予定から逆算して選ぶのも、ひとつの方法です。
            </p>
          </div>
        </div>
      </section>

      {/* ===== 流れ・ほぐす場所 ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Flow" ja="全身の流れと、10分の使い方" />
          <h3 className="mt-8 text-sm font-medium text-stone-800 tracking-wide">ひととおりほぐす場所</h3>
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
            長いコースでも、強さは途中で変えられます。話さずに過ごしても、眠ってしまってもかまいません。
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
          <SectionHeader en="FAQ" ja="全身のコースのよくある質問" />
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

      <BookingPanel cta="fatigue-bottom" />
    </>
  )
}
