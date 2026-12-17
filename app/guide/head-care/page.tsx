import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import Breadcrumb from '@/components/ui/Breadcrumb'
import SectionHeader from '@/components/ui/SectionHeader'
import CourseCards from '@/components/sections/CourseCards'
import BookingPanel from '@/components/sections/BookingPanel'
import JsonLd from '@/components/seo/JsonLd'
import { faqSchema } from '@/lib/schema'
import { PHONE, PHONE_TEL, SHOP_INFO } from '@/lib/constants'
import { courseById, coursesBy, yen } from '@/data/menu'

/*
 * ヘッドケア（ドライヘッドスパ）とは（2026-12-16 に作り直し）。
 * 何をするか（仰向け・頭皮・側頭部・首の付け根・髪を濡らさない）と、単体とヘッドセットの違いだけを書く。
 * 目・眠り・血のめぐり・顔の引き上げなど、体がどう変わるかは書かない（docs/content-rules.md）
 */

const PATH = '/guide/head-care'
const TITLE = 'ヘッドケア（ドライヘッドスパ）とは｜MARISA 君津店'
const H15 = courseById('head-15')
const H30 = courseById('head-30')
const HS60 = courseById('headset-60')
const DESCRIPTION = `髪を濡らさずに、頭皮・側頭部・首の付け根を手でほぐすヘッドケア（ドライヘッドスパ）。単体の15分${yen(H15.price)}・30分${yen(H30.price)}と、もみほぐしと組み合わせるヘッドセット（60分${yen(HS60.price)}〜）の違いをご案内します。`

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ['ドライヘッドスパ', 'ヘッドケア とは', 'ドライヘッドスパ とは', 'ヘッドスパ 髪を濡らさない', 'ヘッドセット'],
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

const STEPS = [
  {
    title: '仰向けになります',
    body: 'ベッドに仰向けになっていただき、顔や体にタオルをかけて進めます。',
  },
  {
    title: '頭まわりをほぐします',
    body: '頭皮・側頭部・首の付け根を、手でほぐしていきます。',
  },
  {
    title: '強さはお好みで',
    body: '強さの好みは、始める前や途中でもお伝えください。',
  },
  {
    title: 'そのままお帰りいただけます',
    body: '髪を濡らさないので、乾かす時間はいりません。',
  },
]

const HEADSETS = coursesBy('headset')

const HS90 = courseById('headset-90')
const HS120 = courseById('headset-120')
// 内訳（例：もみほぐし45分＋ヘッドケア15分）の前半＝もみほぐしの時間
const bodyPart = (c: { breakdown?: string }) => c.breakdown?.split('＋')[0] ?? ''

// よくある質問は、ほかのページ（/menu/head・/symptom/eye-fatigue・/faq）の質問と重ねない。
// 「髪が濡れないこと」「15分と30分の違い」は本文で説明している
const faqs = [
  {
    q: 'ヘッドケアは、どんな流れで進みますか？',
    a: 'ベッドに仰向けになり、顔や体にタオルをかけて始めます。頭皮・側頭部・首の付け根を、髪を濡らさずに手でほぐしていきます。強さの好みは、始める前や途中でもお伝えください。',
  },
  {
    q: '単体のヘッドケアと、ヘッドセットは、どう選べばいいですか？',
    a: `頭まわりだけをほぐしたい日は、単体の${H15.minutes}分か${H30.minutes}分を。体もほぐしたい日は、もみほぐしとヘッドケアを組み合わせたヘッドセット（${HEADSETS.map((c) => `${c.minutes}分`).join('・')}）をお選びください。`,
  },
  {
    q: `ヘッドセットの${HS60.minutes}分と、${HS90.minutes}分・${HS120.minutes}分は、何が違いますか？`,
    a: `どの長さでも、ヘッドケアは15分です。${HS60.minutes}分は${bodyPart(HS60)}で、肩・首・背中が中心です。${HS90.minutes}分は${bodyPart(HS90)}、${HS120.minutes}分は${bodyPart(HS120)}で、全身をほぐします。`,
  },
]

const related = [
  { href: '/menu/head', label: 'ヘッドケアのメニュー', note: '15分・30分の料金' },
  { href: '/menu/set', label: 'セットコース', note: 'ヘッドセット・足つぼセット' },
  { href: '/guide/course-selection', label: 'コースの選び方', note: '時間・部位・セットで選ぶ' },
  { href: '/guide/foot-reflexology', label: '足つぼ・リフレクソロジーとは', note: '足裏からふくらはぎまで' },
  { href: '/symptom/eye-fatigue', label: '目元・頭まわりをほぐしたい方へ', note: '頭まわりのケアの選び方' },
  { href: '/scene/after-work', label: '仕事帰りのご利用', note: '帰り道に寄るときのこと' },
]

export default function GuideHeadCarePage() {
  return (
    <>
      <JsonLd data={faqSchema(faqs)} />

      {/* ===== ページの見出し ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: 'ガイド', href: '/guide' }, { label: 'ヘッドケア（ドライヘッドスパ）とは' }]} />
          <div className="mt-4">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">Head Care</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800 leading-snug">
              ヘッドケア（ドライヘッドスパ）とは
            </h1>
            <p className="mt-4 text-stone-700 text-sm leading-loose max-w-2xl">
              当店のヘッドケアは、髪を濡らさずに頭まわりを手でほぐすドライヘッドスパです。どんなふうに進むかと、単体のコースとヘッドセットの違いをまとめました。
            </p>
          </div>
        </div>
      </div>

      {/* ===== 髪を濡らさないヘッドケア ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Dry Head Spa" ja="髪を濡らさないヘッドケア" />
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p>ドライヘッドスパは、水やシャンプーを使わずに、乾いた髪のまま受けるヘッドケアです。</p>
            <p>頭皮・側頭部・首の付け根を、手でほぐしていきます。</p>
            <p>髪を乾かす時間がいらないので、終わったらそのままお帰りいただけます。仕事帰りや、このあとに予定がある日にも選びやすいケアです。</p>
          </div>
          <figure className="mt-10">
            <Image
              src="/LINE_ALBUM_もみほぐしMARISA_260615_25.jpg"
              alt="仰向けになった方の頭を、タオルの上から両手で包むようにほぐしている様子"
              width={2016}
              height={1512}
              sizes="(min-width: 768px) 720px, 100vw"
              className="w-full h-auto"
            />
            <figcaption className="mt-2 text-xs text-stone-600">仰向けで、頭まわりをほぐしているところ</figcaption>
          </figure>
        </div>
      </section>

      {/* ===== 進み方 ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-5xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Flow" ja="どんなふうに進むか" />
          <div className="mt-10 grid gap-10 md:grid-cols-[1fr_300px] md:items-start">
            <ol className="space-y-3">
              {STEPS.map((s, i) => (
                <li key={s.title} className="flex gap-4 bg-cream-50 border border-sand-200 p-5">
                  <span className="font-en text-brown-600 text-sm font-medium shrink-0">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <p className="text-sm font-medium text-stone-800 mb-1">{s.title}</p>
                    <p className="text-sm text-stone-700 leading-loose">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <figure className="max-w-xs mx-auto md:max-w-none">
              <Image
                src="/LINE_ALBUM_もみほぐしMARISA_260615_26.jpg"
                alt="仰向けになった方の首元から肩に、タオルの上から両手をあてている様子"
                width={1584}
                height={1908}
                sizes="(min-width: 768px) 300px, 320px"
                className="w-full h-auto"
              />
              <figcaption className="mt-2 text-xs text-stone-600">首元から肩まわりに手をあてているところ</figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* ===== コース ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-5xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Courses" ja="単体のヘッドケアと、ヘッドセット" />
          <div className="mt-8 max-w-3xl space-y-4 text-sm text-stone-700 leading-loose">
            <p>頭まわりだけをほぐしたい日は、単体のヘッドケア15分・30分です。</p>
            <p>15分は、短い時間で気分を切り替えたいときに。30分は、頭皮・側頭部・首の付け根まで、時間をかけてほぐします。</p>
          </div>
          <div className="mt-8">
            <CourseCards ids={['head-15', 'head-30']} cta="guide-head-single" columns={2} />
          </div>
          <div className="mt-14 max-w-3xl space-y-4 text-sm text-stone-700 leading-loose">
            <h3 className="text-base font-medium text-stone-800 tracking-wide">肩・首・背中も一緒に、という日はヘッドセット</h3>
            <p>ヘッドセットは、もみほぐしにヘッドケアを15分組み合わせたコースです。</p>
            <p>60分は肩・首・背中のもみほぐしが中心です。90分と120分は、全身のもみほぐしにヘッドケアを組み合わせます。</p>
          </div>
          <div className="mt-8">
            <CourseCards ids={['headset-60', 'headset-90', 'headset-120']} cta="guide-head-set" />
          </div>
        </div>
      </section>

      {/* ===== お伝えしておきたいこと ===== */}
      <section className="py-16 lg:py-20 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Please Note" ja="ご予約の前に" />
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p>ヘッドケアは、頭まわりを手でほぐしながら静かに過ごす、リラクゼーションの時間です。体がどう変わるかは、お約束していません。</p>
            <p className="border-l-2 border-brown-300 pl-4 text-stone-800">
              痛み・しびれ・発熱など体調に不安があるときは、医療機関にご相談ください。
            </p>
            <p>
              頭皮に傷があるときは、ご予約の前に
              <a href={PHONE_TEL} className="text-brown-600 underline underline-offset-2">
                お電話（{PHONE}）
              </a>
              でお尋ねください。
            </p>
          </div>
        </div>
      </section>

      {/* ===== よくある質問 ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="FAQ" ja="ヘッドケアのよくある質問" />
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

      <BookingPanel cta="guide-head-bottom" />
    </>
  )
}
