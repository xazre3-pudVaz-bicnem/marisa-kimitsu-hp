import type { Metadata } from 'next'
import Link from 'next/link'
import Breadcrumb from '@/components/ui/Breadcrumb'
import SectionHeader from '@/components/ui/SectionHeader'
import BookingPanel from '@/components/sections/BookingPanel'
import JsonLd from '@/components/seo/JsonLd'
import { faqSchema } from '@/lib/schema'
import { PHONE, PHONE_TEL, SHOP_INFO } from '@/lib/constants'
import { courseById } from '@/data/menu'

/*
 * 施術のあとの過ごし方（2026-12-16 に作り直し）。
 * 水分・入浴・お酒・運動は「一般的なすすめ方」として書く（体のしくみの説明や、出ていく・流れるといった話はしない）。
 * 翌日のだるさ（揉み返し）は、次の来店で強さや時間を調整すること、不安なときは医療機関へ、の2つだけ
 */

const PATH = '/guide/after-care'
const TITLE = '施術のあとの過ごし方｜MARISA 君津店'
const DESCRIPTION =
  'もみほぐしのあとの過ごし方。水分をとってゆっくり過ごすこと、当日の入浴・飲酒・激しい運動の考え方、翌日にだるさ（揉み返し）を感じたときの伝え方、医療機関に相談したいときの目安をまとめました。'

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ['もみほぐし 後 過ごし方', 'もみほぐし 揉み返し', 'もみほぐし 後 お風呂', 'もみほぐし 後 お酒', 'もみほぐし 後 水分'],
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: PATH,
    siteName: SHOP_INFO.name,
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
    locale: 'ja_JP',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: PATH },
}

const B70 = courseById('body-70')

const PLAN = [
  '施術のあとに急ぎの予定を入れないと、ゆっくり過ごしやすくなります。',
  `予約の枠は、お着替えやご相談を含む目安です。${B70.minutes}分のコースなら、約${B70.slotMinutes}分を見込んでください。`,
  '車で来る日は、帰る前にひと息つく時間も見込んでおくと慌てません。',
  `夜に受ける日は、最終受付の${SHOP_INFO.lastOrder}に間に合うようにご予約ください。`,
]

const RIGHT_AFTER = [
  '施術が終わったら、急に立ち上がらず、ゆっくり体を起こしてください。',
  'お水やお茶などで水分をとって、ひと息ついてからお帰りください。',
  'お車でお帰りの方は、すぐに出発せず、落ち着いてから運転してください。',
]

const TELL_US = [
  '強さの好み（前回より弱め・強め）',
  'ほぐしてほしい部位と、さわってほしくない部位',
  '前回のあとの感じ方（だるさが残った、など）',
  'その日の体調や、おけがのこと',
]

const faqs = [
  {
    q: '施術のあと、お風呂に入ってもいいですか？',
    a: '入って構いません。当日は長い時間の入浴を控えめにして、ゆっくり過ごすのが一般的なすすめ方です。',
  },
  {
    q: '施術の当日は、お酒や運動を控えたほうがいいですか？',
    a: '当日は、お酒や激しい運動を控えめにして、ゆっくり過ごすのが一般的なすすめ方です。',
  },
  {
    q: '翌日にだるさを感じたら、どうすればいいですか？',
    a: 'ゆっくり過ごしてください。次にご来店のときにお伝えいただければ、強さや時間を調整します。痛みが強い、何日も続くなど不安があるときは、医療機関にご相談ください。',
  },
]

const related = [
  { href: '/guide/frequency', label: '通う間隔の考え方', note: '予定とご予算に合わせた通い方' },
  { href: '/guide/what-is-momihogushi', label: 'もみほぐしとは', note: 'はじめての方に、まず読んでほしいこと' },
  { href: '/guide/course-selection', label: 'コースの選び方', note: '時間・部位・セットで選ぶ' },
  { href: '/first', label: '初めての方へ', note: '予約から帰るまでの流れ' },
  { href: '/faq', label: 'よくある質問', note: '予約・当日・お支払いなど' },
  { href: '/scene/night', label: '夜遅くのご利用', note: `最終受付${SHOP_INFO.lastOrder}までの使い方` },
]

export default function GuideAfterCarePage() {
  return (
    <>
      <JsonLd data={faqSchema(faqs)} />

      {/* ===== ページの見出し ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: 'ガイド', href: '/guide' }, { label: '施術のあとの過ごし方' }]} />
          <div className="mt-4">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">After Care</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800 leading-snug">施術のあとの過ごし方</h1>
            <p className="mt-4 text-stone-700 text-sm leading-loose max-w-2xl">
              もみほぐしのあとは、急がずにゆっくり過ごすのがおすすめです。予定の組み方から、当日の過ごし方、翌日にだるさを感じたときのことまでまとめました。
            </p>
          </div>
        </div>
      </div>

      {/* ===== 予定の組み方 ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Planning" ja="施術の日の予定の組み方" />
          <ul className="mt-8 space-y-3 text-sm text-stone-700 leading-loose">
            {PLAN.map((t) => (
              <li key={t} className="border-l-2 border-sand-300 pl-4">
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ===== 終わってすぐ ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Right After" ja="終わってすぐ" />
          <ol className="mt-8 space-y-3">
            {RIGHT_AFTER.map((t, i) => (
              <li key={t} className="flex gap-4 bg-cream-50 border border-sand-200 p-5">
                <span className="font-en text-brown-600 text-sm font-medium shrink-0">{String(i + 1).padStart(2, '0')}</span>
                <p className="text-sm text-stone-700 leading-loose">{t}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ===== 当日 ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="That Day" ja="当日の過ごし方" />
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p className="border-l-2 border-brown-300 pl-4 text-stone-800">
              当日は、長い時間の入浴やお酒、激しい運動を控えめにして、ゆっくり過ごすのが一般的なすすめ方です。
            </p>
            <p>無理に我慢する必要はありません。いつもより少しゆっくり過ごす、くらいに考えてください。</p>
            <p>夜に受けた日は、そのまま家でくつろぐ時間にするのもひとつです。</p>
          </div>
        </div>
      </section>

      {/* ===== 翌日 ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Next Day" ja="翌日にだるさを感じたら" />
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p>施術の翌日に、ほぐした所がだるく感じることがあります。「揉み返し」と呼ばれることもあります。</p>
            <p>感じ方には個人差があります。強めの圧が合う方もいれば、弱めが合う方もいます。</p>
            <p className="border-l-2 border-brown-300 pl-4 text-stone-800">
              次にご来店のときにお伝えいただければ、強さや時間を調整します。
            </p>
            <p>強さの好みは、施術の途中でもお伝えいただけます。</p>
          </div>
        </div>
      </section>

      {/* ===== 医療機関へ ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="When to Consult" ja="医療機関に相談したいとき" />
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p>もみほぐしは医療ではないため、体の不調をみることはできません。</p>
            <p className="border-l-2 border-brown-300 pl-4 text-stone-800">
              痛み・しびれ・発熱など体調に不安があるときは、医療機関にご相談ください。
            </p>
            <p>痛みが強い、何日も続く、といったときも同じです。受ける前から気になる痛みがあるときも、先に医療機関にご相談ください。</p>
            <p>妊娠中の方、おけがをされている方、咳やくしゃみが続いている方は、お断りする場合があります。</p>
          </div>
        </div>
      </section>

      {/* ===== 次に伝えてほしいこと ===== */}
      <section className="py-16 lg:py-20 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Tell Us" ja="次に来るときに、伝えてほしいこと" />
          <ul className="mt-8 grid sm:grid-cols-2 gap-3 text-sm text-stone-700">
            {TELL_US.map((t) => (
              <li key={t} className="border border-sand-200 bg-cream-50 px-4 py-3 leading-relaxed">
                {t}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-stone-700 leading-loose">
            ご予約の前に気になることがあれば、
            <a href={PHONE_TEL} className="text-brown-600 underline underline-offset-2">
              お電話（{PHONE}）
            </a>
            でお尋ねください。通う間隔については、
            <Link href="/guide/frequency" className="text-brown-600 underline underline-offset-2">
              通う間隔の考え方
            </Link>
            にまとめています。
          </p>
        </div>
      </section>

      {/* ===== よくある質問 ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="FAQ" ja="施術のあとのよくある質問" />
          <div className="mt-8 space-y-4">
            {faqs.map((f) => (
              <div key={f.q} className="border border-sand-200 bg-sand-100 p-6">
                <h3 className="text-sm font-medium text-stone-800 mb-3 leading-snug tracking-wide">
                  <span className="font-en text-brown-600 mr-2" aria-hidden="true">
                    Q.
                  </span>
                  {f.q}
                </h3>
                <p className="text-sm text-stone-700 leading-loose pl-5">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== あわせて読みたい ===== */}
      <section className="py-12 lg:py-16 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <h2 className="text-base font-medium tracking-wide text-stone-800 mb-5">あわせて読みたい</h2>
          <ul className="grid sm:grid-cols-2 gap-3">
            {related.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="block h-full border border-sand-300 bg-cream-50 px-4 py-3 hover:border-brown-300 transition-colors"
                >
                  <span className="block text-sm text-stone-800">{l.label}</span>
                  <span className="block mt-0.5 text-xs text-stone-600">{l.note}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <BookingPanel cta="guide-after-care-bottom" />
    </>
  )
}
