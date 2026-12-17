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
 * 部位から選ぶ：肩・首まわり（URL は前のページのまま）。
 * ほぐす部位・場面・当日の流れで書き、体の変化や結果はうたわない（docs/content-rules.md）。
 * 料金・分数・営業時間は data/menu.ts と lib/constants.ts から読む
 */

const PATH = '/symptom/stiff-shoulder'

const body45 = courseById('body-45')
const body70 = courseById('body-70')
const headset60 = courseById('headset-60')
const headset90 = courseById('headset-90')

const TITLE = '肩・首まわりのもみほぐし｜MARISA 君津店'
const DESCRIPTION = `首の付け根・肩・肩甲骨のまわりを中心にほぐすコースと当日の流れ。${body45.name} ${yen(body45.price)}から、頭のケアを足すヘッドセットも。営業${SHOP_INFO.hours}・当日予約可。`

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ['肩 首 もみほぐし', '首の付け根 ほぐす', '肩甲骨のまわり もみほぐし', '君津 もみほぐし 肩', 'ヘッドセット もみほぐし'],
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
    title: 'スマートフォンやパソコンをのぞき込んだ日',
    desc: '気づけば数時間、首が前に出た姿勢のまま。そんな日の終わりに。',
  },
  {
    title: '長い時間ハンドルを握っていた日',
    desc: '腕を前に出し、肩に力が入ったままの運転。着いたとたん、思わず肩を回したくなる日に。',
  },
  {
    title: '重いバッグや荷物を持ち歩いた日',
    desc: 'いつも同じ側の肩にかけるバッグ。買い物袋や仕事の道具を、何度も運んだ日に。',
  },
  {
    title: '抱っこやおんぶが続いた日',
    desc: '小さなお子さんを抱える腕と肩を、一日じゅう使った日に。',
  },
  {
    title: '寒さで肩をすくめて過ごした日',
    desc: '冷たい風の中を歩いたり、外で作業をしたり。肩に力が入ったまま帰ってきた日に。',
  },
]

const areas = [
  { name: '首の付け根', desc: '首の後ろから、肩へつながるあたり。' },
  { name: '肩の上', desc: '首の横から肩先まで。手でつかむようにほぐします。' },
  { name: '肩甲骨のまわり', desc: '肩甲骨の内側と外側。腕を少し動かしながらほぐすこともあります。' },
  { name: '首すじ', desc: '仰向けのとき、首の横から後ろにかけてほぐすことがあります。' },
]

const steps = [
  {
    title: 'ほぐしたい場所をうかがいます',
    desc: '首の付け根、右の肩、肩甲骨の内側など。指で示していただいてもかまいません。強さの好みもお聞きします。',
  },
  {
    title: 'お着替え',
    desc: 'お着替えを用意しています。仕事帰りの服のままで、気にせずお越しください。',
  },
  {
    title: 'うつ伏せで、背中側から',
    desc: '首の付け根から肩、肩甲骨のまわりへ。手のひらや指を使ってほぐします。',
  },
  {
    title: '仰向けで、首すじと肩の前側を',
    desc: '仰向けになり、首すじや肩の前側をほぐすこともあります。',
  },
  {
    title: '10分を、肩・首まわりに',
    desc: '計70分・計100分には、お好きな部位に使える10分があります。肩・首まわりにあてたいときは、はじめにお伝えください。',
  },
]

const tellUs = [
  '左右のどちらが気になるか',
  '首に触れられるのが苦手かどうか',
  '強めが好きか、弱めが好きか',
  'その日にしていたこと（パソコン・運転・抱っこなど）',
]

const faqs: { q: string; a: string }[] = [
  {
    q: '肩・首まわりだけを集中してほぐしてもらえますか？',
    a: `はい。はじめにお伝えいただければ、肩・首まわりを中心にほぐします。短めの時間なら${body45.name}、全身もほぐしたい日は計${body70.minutes}分の10分を肩・首にあてる方法もあります。`,
  },
  {
    q: '首を触られるのが苦手です。外してもらえますか？',
    a: '触れてほしくない部位は、はじめにお伝えください。外すことも、首だけ弱めにすることもできます。途中で気が変わったときも、声をかけてください。',
  },
  {
    q: '肩甲骨のまわりもほぐしてもらえますか？',
    a: 'はい。うつ伏せで、肩甲骨の内側や外側のまわりをほぐします。腕を少し動かしながらほぐすこともあります。',
  },
  {
    q: '右の肩だけ、左の首だけ、のように片側を中心にできますか？',
    a: 'できます。気になる側を、はじめにお伝えください。施術の途中で「そこをもう少し」と言っていただいても大丈夫です。',
  },
]

const related = [
  { href: '/symptom/eye-fatigue', label: '目元・頭まわり', desc: '目を使った日に、ドライのヘッドケアを。' },
  { href: '/symptom/desk-work', label: 'デスクワークのあと', desc: '肩・首・背中から腕まで、まとめてほぐす日に。' },
  { href: '/menu/body-care', label: 'もみほぐしのメニュー', desc: `${body45.minutes}分からの時間と料金。` },
  { href: '/menu/set', label: 'ヘッドセット・足つぼセット', desc: `${headset60.name}・${headset90.name}など、頭のケアとの組み合わせ。` },
  { href: '/guide/course-selection', label: 'コースの選び方', desc: '時間と、ほぐす範囲から選ぶ考え方。' },
  { href: '/first', label: 'はじめての方へ', desc: '予約から当日の流れ、服装まで。' },
]

export default function ShouldersNeckPage() {
  return (
    <>
      {/* ===== ヒーロー ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: '部位・場面から選ぶ', href: '/symptom' }, { label: '肩・首まわり' }]} />
          <div className="mt-4 max-w-3xl">
            <p className="font-en text-xs tracking-widest uppercase text-brown-400 mb-3">{'Shoulders & Neck'}</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800 leading-snug">
              肩・首まわりを、首の付け根からほぐす
            </h1>
            <p className="mt-5 text-stone-700 text-sm leading-loose">
              画面をのぞき込む時間や、ハンドルを握る時間が長かった日に。
              首の付け根から肩、肩甲骨のまわりまでを中心に、時間をとってほぐしませんか。
            </p>
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="営業のご案内">
              {facts.map((f) => (
                <li key={f} className="text-xs text-stone-700 border border-sand-300 bg-cream-50 px-3 py-1">
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <ReserveButton href={BMERIT_URL} label="空き状況を見る・予約する" cta="stiff-shoulder-hero" />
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
              src="/LINE_ALBUM_もみほぐしMARISA_260615_9.jpg"
              alt="うつ伏せの方の肩の上を、スタッフが手でつかむようにほぐしている様子"
              fill
              sizes="(min-width: 1280px) 640px, 50vw"
              className="object-cover"
            />
          </div>
          <div className="relative aspect-[4/3] overflow-hidden">
            <Image
              src="/LINE_ALBUM_もみほぐしMARISA_260615_16.jpg"
              alt="仰向けで顔にタオルをかけた方の首すじを、スタッフが手でほぐしている様子"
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
          <SectionHeader en="Scenes" ja="こんな日に" lead="肩・首まわりをほぐしたくなるのは、たとえばこんな日です。" />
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
          <SectionHeader en="Courses" ja="肩・首まわりを中心にするなら、この3つ" />
          <p className="mt-2 max-w-3xl text-sm text-stone-700 leading-loose">
            肩・首まわりを中心に、短めの時間でほぐすなら{body45.name}です。
            全身をひととおりほぐしてから、サービスの10分を肩・首にあてるなら計{body70.minutes}分（{body70.breakdown}）。
            頭まで続けてほぐしたい日は、{headset60.breakdown}の{headset60.name}を選べます。
          </p>
          <div className="mt-10">
            <CourseCards ids={['body-45', 'body-70', 'headset-60']} cta="stiff-shoulder-courses" />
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
            強さは途中でも変えられます。「もう少し弱く」「そこをもう少し」と、気軽に声をかけてください。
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

      {/* ===== 来店の前に ===== */}
      <section className="py-14 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Before Your Visit" ja="来店の前に" />
          <ul className="mt-2 list-disc pl-5 space-y-2 text-sm text-stone-700 leading-loose">
            <li>髪が長い方は、ゴムやクリップでまとめておくと、首の付け根までほぐしやすくなります。</li>
            <li>ネックレスなど首まわりのアクセサリーは、外しておくとお着替えがスムーズです。</li>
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
          <SectionHeader en="FAQ" ja="肩・首まわりのよくある質問" />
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

      <BookingPanel cta="stiff-shoulder-bottom" />
    </>
  )
}
