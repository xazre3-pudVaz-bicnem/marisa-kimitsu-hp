import type { Metadata } from 'next'
import Link from 'next/link'
import Breadcrumb from '@/components/ui/Breadcrumb'
import SectionHeader from '@/components/ui/SectionHeader'
import CourseCards from '@/components/sections/CourseCards'
import BookingPanel from '@/components/sections/BookingPanel'
import JsonLd from '@/components/seo/JsonLd'
import { faqSchema } from '@/lib/schema'
import { PHONE, PHONE_TEL, SHOP_INFO } from '@/lib/constants'
import { courseById, yen } from '@/data/menu'

/*
 * 足つぼ・リフレクソロジーとは（2026-12-16 に作り直し）。
 * 足裏の場所と内臓などを結びつける説明（〇〇の反射区）は書かない（体がどう変わるかをうたうことになるため）。
 * 何をするか（足裏・ふくらはぎ・強さの伝え方・服装）と、単体と足つぼセットの違いだけ。
 * 写真は使っていない（足つぼの様子の写真が無い。腕をのばす写真を足のケアとして載せない）
 */

const PATH = '/guide/foot-reflexology'
const TITLE = '足つぼ・リフレクソロジーとは｜MARISA 君津店'
const F30 = courseById('foot-30')
const F60 = courseById('foot-60')
const FS60 = courseById('footset-60')
const DESCRIPTION = `足裏からふくらはぎまでを手でほぐす足つぼ（リフレクソロジー）。単体の30分${yen(F30.price)}・60分${yen(F60.price)}と、もみほぐしと組み合わせる足つぼセット（60分${yen(FS60.price)}〜）の違い、強さの伝え方をご案内します。`

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ['足つぼ', 'リフレクソロジー とは', '足つぼ とは', '足つぼセット', '足裏 ほぐし'],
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

const faqs = [
  {
    q: '足つぼは、強いほうがいいのですか？',
    a: '強さに決まりはありません。足裏は感じ方に個人差があるので、心地よいと感じる強さをお伝えください。途中で変えたいときも、その場でお知らせください。',
  },
  {
    q: 'くすぐったがりでも、足つぼを受けられますか？',
    a: 'はい。くすぐったいときや、痛いと感じるときは、遠慮なくお伝えください。強さを調整しながら進めます。',
  },
  {
    q: '単体の足つぼと、足つぼセットは、どう選べばいいですか？',
    a: `足裏を中心にほぐしたい日は、単体の足つぼを。${F60.minutes}分は、ふくらはぎまで時間をかけてほぐします。体もほぐしたい日は、もみほぐしと足つぼ30分を組み合わせた足つぼセットをお選びください。`,
  },
  {
    q: '足裏から、体の調子がわかるのですか？',
    a: '当店の足つぼでは、足裏から体の調子をみたり、言い当てたりはしていません。足裏やふくらはぎを手でほぐす、リラクゼーションの時間です。体調に不安があるときは、医療機関にご相談ください。',
  },
]

const related = [
  { href: '/menu/foot', label: '足つぼのメニュー', note: '30分・60分の料金' },
  { href: '/menu/set', label: 'セットコース', note: 'ヘッドセット・足つぼセット' },
  { href: '/guide/course-selection', label: 'コースの選び方', note: '時間・部位・セットで選ぶ' },
  { href: '/guide/head-care', label: 'ヘッドケア（ドライヘッドスパ）とは', note: '髪を濡らさない頭まわりのケア' },
  { href: '/symptom/leg-fatigue', label: '脚・足裏をほぐしたい方へ', note: '脚まわりのケアの選び方' },
  { href: '/scene/holiday', label: '休日のご利用', note: '時間に余裕のある日に' },
]

export default function GuideFootReflexologyPage() {
  return (
    <>
      <JsonLd data={faqSchema(faqs)} />

      {/* ===== ページの見出し ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: 'ガイド', href: '/guide' }, { label: '足つぼ・リフレクソロジーとは' }]} />
          <div className="mt-4">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">Foot Reflexology</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800 leading-snug">
              足つぼ・リフレクソロジーとは
            </h1>
            <p className="mt-4 text-stone-700 text-sm leading-loose max-w-2xl">
              当店の足つぼは、足裏を中心に、手と指でほぐしていくリラクゼーションです。どんなふうに進むか、強さの伝え方、単体とセットの違いをまとめました。
            </p>
          </div>
        </div>
      </div>

      {/* ===== 足つぼとは ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="About" ja="足裏からふくらはぎまでを、手でほぐす時間" />
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p>足つぼ（リフレクソロジー）は、足裏を中心に、手と指でほぐしていくケアです。</p>
            <p>
              ほぐす範囲は、時間で変わります。{F30.minutes}分は足裏が中心で、{F60.minutes}分は足裏からふくらはぎまでほぐします。
            </p>
            <p>当店の足つぼは、足裏やふくらはぎを手でほぐす、リラクゼーションの時間としてご用意しています。</p>
            <p>足裏の様子から体の調子を言い当てるようなことは、していません。</p>
          </div>
        </div>
      </section>

      {/* ===== 強さの伝え方 ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Pressure" ja="強さの伝え方" />
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p>足裏は、同じ強さでも感じ方に個人差があります。</p>
            <p className="border-l-2 border-brown-300 pl-4 text-stone-800">
              強い・弱いと感じたら、遠慮なくその場でお伝えください。
            </p>
            <p>強ければいい、というものではありません。心地よいと感じる強さでお受けください。</p>
            <p>はじめての方は、「弱めから始めてほしい」とお伝えいただくこともできます。</p>
          </div>
        </div>
      </section>

      {/* ===== 服装と当日のこと ===== */}
      <section className="py-16 lg:py-20 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Before Your Visit" ja="服装と、ご予約の前に" />
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p>
              予約の枠には、お着替えやご相談の時間も入っています。{F30.minutes}分のコースなら、予約の枠は約{F30.slotMinutes}分です。
            </p>
            <p>おけがをされているときは、お断りする場合があります。</p>
            <p>
              服装や足の状態で迷うときは、ご予約の前に
              <a href={PHONE_TEL} className="text-brown-600 underline underline-offset-2">
                お電話（{PHONE}）
              </a>
              でお尋ねください。
            </p>
          </div>
        </div>
      </section>

      {/* ===== コース ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-5xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Courses" ja="単体の足つぼと、足つぼセット" />
          <div className="mt-8 max-w-3xl space-y-4 text-sm text-stone-700 leading-loose">
            <p>足だけをほぐしたい日は、単体の足つぼ30分・60分です。</p>
          </div>
          <div className="mt-8">
            <CourseCards ids={['foot-30', 'foot-60']} cta="guide-foot-single" columns={2} />
          </div>
          <div className="mt-14 max-w-3xl space-y-4 text-sm text-stone-700 leading-loose">
            <h3 className="text-base font-medium text-stone-800 tracking-wide">体も一緒に、という日は足つぼセット</h3>
            <p>足つぼセットは、もみほぐしに足つぼを30分組み合わせたコースです。</p>
            <p>60分のセットは上半身のもみほぐしが中心です。90分と120分のセットは、全身のもみほぐしに足つぼを組み合わせます。</p>
            <p>立ち仕事や、よく歩いた日の選び方のひとつです。</p>
          </div>
          <div className="mt-8">
            <CourseCards ids={['footset-60', 'footset-90', 'footset-120']} cta="guide-foot-set" />
          </div>
        </div>
      </section>

      {/* ===== よくある質問 ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="FAQ" ja="足つぼのよくある質問" />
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

      <BookingPanel cta="guide-foot-bottom" />
    </>
  )
}
