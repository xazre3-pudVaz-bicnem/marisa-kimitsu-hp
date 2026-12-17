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
 * 部位から選ぶ：脚・足裏（URL は前のページのまま）。足つぼ・足つぼセットの案内が中心。
 * ほぐす範囲は data/menu.ts の説明（足つぼ30分＝足裏、60分＝足裏からふくらはぎ）の範囲で書く。
 * 体の変化や結果はうたわない（docs/content-rules.md）
 */

const PATH = '/symptom/leg-fatigue'

const foot30 = courseById('foot-30')
const foot60 = courseById('foot-60')
const footset60 = courseById('footset-60')
const footset90 = courseById('footset-90')
const body70 = courseById('body-70')

const TITLE = '脚・足裏をほぐす足つぼ・足つぼセット｜MARISA 君津店'
const DESCRIPTION = `立ち仕事や歩いた日に。足裏を中心にした${foot30.name} ${yen(foot30.price)}から、ふくらはぎまでの${foot60.minutes}分、もみほぐしと組み合わせた足つぼセットも。営業${SHOP_INFO.hours}・当日予約可。`

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ['立ち仕事 足つぼ', '足裏 ほぐす', 'ふくらはぎ もみほぐし', '足つぼセット'],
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
    title: '立ちっぱなしの仕事の日',
    desc: '売り場や調理場、工場のライン。ほとんど座らずに過ごした日に。',
  },
  {
    title: 'よく歩いた日',
    desc: '買い物や観光、子どもの行事。いつもより歩数が多かった日に。',
  },
  {
    title: '慣れない靴で過ごした日',
    desc: '式典や出張で、革靴やヒールのある靴を長く履いた日に。',
  },
  {
    title: '座ったまま移動した日',
    desc: '新幹線や飛行機での移動、長い会議。脚をほとんど動かさなかった日に。',
  },
]

const areas = [
  { name: '足裏', desc: '足つぼの中心。かかとから、指のつけ根まで。' },
  { name: 'ふくらはぎ', desc: `${foot60.name}では、足裏からふくらはぎまでほぐします。` },
  { name: '太もも', desc: 'もみほぐしのコースで。10分のサービスを脚にあてることもできます。' },
  { name: '上半身・全身（足つぼセット）', desc: '足つぼセットでは、もみほぐしと足裏のケアを続けて受けられます。' },
]

const steps = [
  {
    title: 'ほぐしたい場所と、強さの好みをうかがいます',
    desc: '足つぼは、同じ強さでも感じ方に個人差があります。はじめは控えめにして、様子を見ながら進めることもできます。',
  },
  {
    title: 'お着替え',
    desc: 'お着替えを用意しています。ふくらはぎまでほぐすコースでも、服装を気にせずお越しください。',
  },
  {
    title: '足裏から',
    desc: `足つぼは、足裏を中心にほぐします。${foot60.name}では、足裏からふくらはぎまで時間をかけてほぐします。`,
  },
  {
    title: '足つぼセットは、もみほぐしと続けて',
    desc: '60分は、上半身のもみほぐしと足裏のケアを半分ずつ。90分は、全身のもみほぐしに足裏のケアを30分足します。',
  },
  {
    title: 'もみほぐしで、脚を中心に',
    desc: '計70分・計100分なら、お好きな部位に使える10分を、太ももやふくらはぎにあてることもできます。',
  },
]

const tellUs = [
  '足つぼが初めてかどうか',
  '足裏とふくらはぎ、どちらを中心にしたいか',
  'その日にどのくらい立っていたか、歩いたか',
  '足にけがや、触れてほしくない場所があるか',
]

const faqs: { q: string; a: string }[] = [
  {
    q: 'ふくらはぎもほぐしてもらえますか？',
    a: `${foot60.name}では、足裏からふくらはぎまで時間をかけてほぐします。もみほぐしのコースでも、ふくらはぎを中心にしたいときは、はじめにお伝えください。`,
  },
  {
    q: '足つぼセットのもみほぐしは、どこをほぐしますか？',
    a: `${footset60.name}（${footset60.breakdown}）は、上半身のもみほぐしと足裏のケアを半分ずつ。${footset90.name}（${footset90.breakdown}）は、全身のもみほぐしに足裏のケアを30分足します。`,
  },
  {
    q: '足つぼが初めてです。強さは調整してもらえますか？',
    a: '調整できます。感じ方には個人差があるので、はじめは控えめに進めることもできます。強い・弱いと感じたら、途中でもお伝えください。',
  },
  {
    q: '立ち仕事のあとは、足つぼと足つぼセットのどちらを選べばいいですか？',
    a: `足裏を中心にしたい日は${foot30.name}か${foot60.name}を。背中や腰までほぐしたい日は、もみほぐしと組み合わせた足つぼセットが選びやすいコースです。`,
  },
]

const related = [
  { href: '/menu/foot', label: '足つぼのメニュー', desc: `${foot30.minutes}分・${foot60.minutes}分の時間と料金。` },
  { href: '/guide/foot-reflexology', label: '足つぼ（リフレクソロジー）とは', desc: 'はじめての方へ、足つぼについて。' },
  { href: '/menu/set', label: 'ヘッドセット・足つぼセット', desc: 'もみほぐしと足つぼの組み合わせ。' },
  { href: '/symptom/lower-back', label: '腰・背中まわり', desc: '立ったりかがんだりが多かった日に。' },
  { href: '/symptom/sports', label: '運動・スポーツのあと', desc: '走った日、体を動かした日に。' },
  { href: '/scene/after-work', label: '仕事帰りに', desc: '仕事を終えてから寄る使い方。' },
]

export default function LegsFeetPage() {
  return (
    <>
      {/* ===== ヒーロー ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: '部位・場面から選ぶ', href: '/symptom' }, { label: '脚・足裏' }]} />
          <div className="mt-4 max-w-3xl">
            <p className="font-en text-xs tracking-widest uppercase text-brown-400 mb-3">{'Legs & Feet'}</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800 leading-snug">
              立ち仕事や歩いた日に、脚・足裏をほぐす
            </h1>
            <p className="mt-5 text-stone-700 text-sm leading-loose">
              一日じゅう立っていた日や、よく歩いた日に。
              足裏を中心にした足つぼと、ふくらはぎや全身までほぐすコースから選べます。
            </p>
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="営業のご案内">
              {facts.map((f) => (
                <li key={f} className="text-xs text-stone-700 border border-sand-300 bg-cream-50 px-3 py-1">
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <ReserveButton href={BMERIT_URL} label="空き状況を見る・予約する" cta="leg-fatigue-hero" />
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

      {/* ===== こんな日に ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Scenes" ja="こんな日に" lead="足裏やふくらはぎをほぐしたくなる日の例です。" />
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
          <SectionHeader en="Courses" ja="脚・足裏をほぐすなら、この4つ" />
          <p className="mt-2 max-w-3xl text-sm text-stone-700 leading-loose">
            足裏を中心にするなら{foot30.name}、ふくらはぎまで時間をかけるなら{foot60.name}です。
            上半身もほぐしたい日は{footset60.name}（{footset60.breakdown}）。
            全身もほぐしたい日は{footset90.name}（{footset90.breakdown}）を選べます。
          </p>
          <div className="mt-10">
            <CourseCards ids={['foot-30', 'foot-60', 'footset-60', 'footset-90']} columns={2} cta="leg-fatigue-courses" />
          </div>
          <p className="mt-6 text-xs text-stone-600">
            もみほぐしの計{body70.minutes}分などで、脚を中心にする選び方もあります。ほかのコースは
            <Link href="/menu" className="mx-1 underline underline-offset-2 hover:text-brown-500">
              メニュー・料金
            </Link>
            から。
          </p>
        </div>
      </section>

      {/* ===== 流れ・ほぐす場所 ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:gap-14">
          <div>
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
          </div>
          <div className="mt-12 lg:mt-0 lg:pt-16 space-y-8">
            <div className="relative aspect-[3/2] overflow-hidden">
              <Image
                src="/LINE_ALBUM_もみほぐしMARISA_260615_3.jpg"
                alt="カーテンで仕切られた施術スペース。ベッドの上に、たたんだお着替えとタオル"
                fill
                sizes="(min-width: 1024px) 384px, 100vw"
                className="object-cover"
              />
            </div>
            <div className="border border-sand-200 bg-sand-100 p-6">
              <h3 className="text-sm font-medium text-stone-800 mb-3">はじめに伝えていただくと、進めやすいこと</h3>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-stone-700 leading-relaxed">
                {tellUs.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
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
          <SectionHeader en="FAQ" ja="脚・足裏のよくある質問" />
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

      <BookingPanel cta="leg-fatigue-bottom" />
    </>
  )
}
