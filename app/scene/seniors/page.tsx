import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import Breadcrumb from '@/components/ui/Breadcrumb'
import SectionHeader from '@/components/ui/SectionHeader'
import ReserveButton from '@/components/ui/ReserveButton'
import CourseCards from '@/components/sections/CourseCards'
import BookingPanel from '@/components/sections/BookingPanel'
import JsonLd from '@/components/seo/JsonLd'
import { faqSchema } from '@/lib/schema'
import { PHONE, PHONE_TEL, SHOP_INFO } from '@/lib/constants'
import { courseById } from '@/data/menu'

/*
 * シニアの方：強さの調整、ベッドの上がり下り、受ける前のお願い（通院中・お薬はかかりつけの医師に相談）、来かた。
 * 体への働きは書かない。介助・段差・ベッドの高さなど、確かめていないことは書かない
 */

const b45 = courseById('body-45')
const b70 = courseById('body-70')
const head15 = courseById('head-15')
const head30 = courseById('head-30')
const foot30 = courseById('foot-30')

export const metadata: Metadata = {
  title: 'シニアの方のもみほぐし｜MARISA 君津店',
  description: '強さは弱めから伝えられ、途中でも変えられます。ベッドの上がり下りはゆっくりで大丈夫。通院中やお薬を飲んでいる方へのお願い、短めのコース、車とバスでの来かたをまとめました。',
  keywords: ['君津 もみほぐし シニア', '君津 もみほぐし 高齢', '君津 もみほぐし 弱め', '君津 リラクゼーション 年配'],
  openGraph: {
    title: 'シニアの方のもみほぐし｜MARISA 君津店',
    description: '強さの調整、ベッドの上がり下り、受ける前のお願い、短めのコース、来かた。',
    url: '/scene/seniors',
    siteName: SHOP_INFO.name,
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
    locale: 'ja_JP',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: '/scene/seniors' },
}

const FACTS = ['強さは途中でも変更OK', '短めのコースあり', '着替えあり', '無料駐車場', 'バスでも来店可']

const COMFORT = [
  {
    title: '強さは、弱めからでも',
    body: '強さの好みは、はじめにうかがいます。弱めがよいときは、遠慮なくお伝えください。途中でも「もう少し弱く」と変えられます。',
  },
  {
    title: 'ベッドの上がり下りは、ゆっくりと',
    body: '急がなくて大丈夫です。終わったあとも、急に立ち上がらず、ゆっくり体を起こしてください。不安なときは、スタッフに声をかけてください。',
  },
  {
    title: 'つらい姿勢は、はじめに',
    body: 'うつぶせや横向きなど、続けるのがつらい姿勢があるときは、はじめにお伝えください。途中でつらくなったときも、声をかけてください。',
  },
  {
    title: '着替えは、お店に',
    body: '施術用の着替えは、お店に用意しています。予約の枠には、着替えの時間も入っています。',
  },
]

const FAQS = [
  {
    q: 'ベッドに上がったり下りたりするのが不安です。',
    a: 'ゆっくりで大丈夫です。不安なときは、受付のときにスタッフにお伝えください。うつぶせや横向きがつらいときも、はじめにお伝えください。',
  },
  {
    q: '通院中や、お薬を飲んでいても受けられますか？',
    a: '受けてよいかどうかは、かかりつけの医師にご相談ください。ご来店のときは、受付で今日の体調をお伝えください。体調に不安があるときは、ご予約の前にお電話でご相談ください。',
  },
  {
    q: '長い時間横になっているのが心配です。短いコースはありますか？',
    a: `あります。${head15.name}・${head30.name}・${foot30.name}・${b45.name}など、短めのコースから選べます。途中で体勢がつらくなったときは、遠慮なく声をかけてください。`,
  },
]

const RELATED = [
  { label: '初めての方へ', href: '/first', desc: '受付からお会計までの流れ' },
  { label: 'アクセス・駐車場', href: '/access', desc: '地図と、車・バスでの来かた' },
  { label: 'もみほぐしとは', href: '/guide/what-is-momihogushi', desc: 'はじめての方に、まず読んでほしいこと' },
  { label: '施術のあとの過ごし方', href: '/guide/after-care', desc: '受けた日の過ごし方と、次に伝えること' },
  { label: '足つぼ', href: '/menu/foot', desc: '足裏を中心にした、30分と60分のコース' },
  { label: 'ペア・ご家族で', href: '/scene/pair', desc: 'ご夫婦やご家族と、同じ時間に受けたいとき' },
]

const linkCls = 'text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500'

export default function SceneSeniorsPage() {
  return (
    <>
      <JsonLd data={faqSchema(FAQS)} />

      {/* ===== Hero ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: 'ご利用シーン', href: '/scene' }, { label: 'シニアの方' }]} />
          <div className="mt-4 max-w-2xl">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">For Seniors</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800 leading-snug">
              シニアの方へ。
              <br />
              強さの調整と、受ける前のお願い
            </h1>
            <p className="mt-5 text-stone-700 text-sm leading-loose">
              強さの好みは、はじめにうかがい、途中でも変えられます。ベッドの上がり下りのこと、受ける前に伝えていただきたいこと、
              短めのコースの選び方、車とバスでの来かたをまとめました。
            </p>
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="お店の基本情報">
              {FACTS.map((f) => (
                <li key={f} className="text-xs tracking-wide text-brown-700 bg-cream-50 border border-sand-300 px-3 py-1.5">
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-col sm:flex-row gap-3" data-cta="seniors-hero">
              <ReserveButton label="空き状況を見る・予約する" cta="seniors-hero" />
              <a
                href={PHONE_TEL}
                className="inline-flex items-center justify-center px-7 py-3.5 text-sm tracking-widest border border-brown-400 text-brown-600 hover:bg-cream-50 transition-colors"
              >
                電話で相談する（{PHONE}）
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* ===== 受けるときのこと ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-6xl mx-auto px-5 lg:px-8 grid lg:grid-cols-[1.2fr_1fr] gap-10 lg:gap-14 items-start">
          <div>
            <SectionHeader en="Comfort" ja="受けるときのこと" />
            <dl className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {COMFORT.map((c) => (
                <div key={c.title} className="border border-sand-200 bg-cream-50 p-6">
                  <dt className="text-base font-medium text-stone-800 mb-2 tracking-wide">{c.title}</dt>
                  <dd className="text-sm text-stone-700 leading-loose">{c.body}</dd>
                </div>
              ))}
            </dl>
          </div>
          <figure className="lg:mt-16">
            <div className="relative aspect-[3/2] overflow-hidden">
              <Image
                src="/LINE_ALBUM_もみほぐしMARISA_260615_36.jpg"
                alt="白い施術ベッド。頭の側に顔をのせるクッション、足の側に半円形のクッション"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
            </div>
            <figcaption className="mt-2 text-xs text-stone-600">ベッドは{SHOP_INFO.beds}台です。</figcaption>
          </figure>
        </div>
      </section>

      {/* ===== 受ける前のお願い ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="Before You Book"
            ja="受ける前のお願い"
            lead="もみほぐしは医療ではなく、くつろぐための時間です。次のことを、あらかじめお願いしています。"
          />
          <ul className="mt-8 space-y-4">
            <li className="border border-sand-200 bg-cream-50 p-6 text-sm text-stone-700 leading-loose">
              通院している方や、お薬を飲んでいる方は、受けてよいかどうか、かかりつけの医師にご相談ください。
            </li>
            <li className="border border-sand-200 bg-cream-50 p-6 text-sm text-stone-700 leading-loose">
              ご来店のときは、受付で今日の体調と、さわってほしくない部位をお伝えください。
            </li>
            <li className="border border-sand-200 bg-cream-50 p-6 text-sm text-stone-700 leading-loose">
              おけがのある方、咳・くしゃみが続いている方は、お断りする場合があります。
            </li>
            <li className="border border-sand-200 bg-cream-50 p-6 text-sm text-stone-700 leading-loose">
              痛み・しびれ・発熱など体調に不安があるときは、医療機関にご相談ください。
            </li>
          </ul>
          <p className="mt-6 text-sm text-stone-700 leading-relaxed">
            わからないことは、ご予約の前にお電話（
            <a href={PHONE_TEL} className={linkCls}>
              {PHONE}
            </a>
            ）でご相談ください。
          </p>
        </div>
      </section>

      {/* ===== コース ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="Courses"
            ja="短めのコースから"
            lead="はじめは短めのコースで、強さや姿勢の好みを確かめるのもひとつの方法です。料金は税込です。"
          />
          <div className="mt-10">
            <CourseCards ids={['body-45', 'body-70', 'head-30', 'foot-30']} cta="seniors-courses" columns={2} />
          </div>
          <dl className="mt-12 max-w-3xl divide-y divide-sand-200 border-y border-sand-200">
            <div className="py-4 sm:grid sm:grid-cols-[11rem_1fr] sm:gap-6">
              <dt className="text-sm font-medium text-stone-800">まずは短めに</dt>
              <dd className="mt-1 sm:mt-0 text-sm text-stone-700 leading-relaxed">
                {b45.name}。予約の枠は約{b45.slotMinutes}分です。
              </dd>
            </div>
            <div className="py-4 sm:grid sm:grid-cols-[11rem_1fr] sm:gap-6">
              <dt className="text-sm font-medium text-stone-800">全身をひととおり</dt>
              <dd className="mt-1 sm:mt-0 text-sm text-stone-700 leading-relaxed">
                計{b70.minutes}分のコース。{b70.breakdown}です。
              </dd>
            </div>
            <div className="py-4 sm:grid sm:grid-cols-[11rem_1fr] sm:gap-6">
              <dt className="text-sm font-medium text-stone-800">頭だけ・足裏だけ</dt>
              <dd className="mt-1 sm:mt-0 text-sm text-stone-700 leading-relaxed">
                {head30.name}は、髪を濡らさないドライのケアです。{foot30.name}は、{foot30.summary}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* ===== 来かた ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Access" ja="車でも、バスでも" />
          <dl className="mt-8 divide-y divide-sand-300 border-y border-sand-300">
            <div className="py-5 sm:grid sm:grid-cols-[7rem_1fr] sm:gap-6">
              <dt className="text-sm font-medium text-stone-800">車</dt>
              <dd className="mt-1 sm:mt-0 text-sm text-stone-700 leading-relaxed">
                無料の駐車場が、店舗前と店舗裏にあります。{SHOP_INFO.landmark}
              </dd>
            </div>
            <div className="py-5 sm:grid sm:grid-cols-[7rem_1fr] sm:gap-6">
              <dt className="text-sm font-medium text-stone-800">バス</dt>
              <dd className="mt-1 sm:mt-0 text-sm text-stone-700 leading-relaxed">{SHOP_INFO.bus}です。</dd>
            </div>
            <div className="py-5 sm:grid sm:grid-cols-[7rem_1fr] sm:gap-6">
              <dt className="text-sm font-medium text-stone-800">住所</dt>
              <dd className="mt-1 sm:mt-0 text-sm text-stone-700 leading-relaxed">
                〒{SHOP_INFO.postalCode} {SHOP_INFO.address}
              </dd>
            </div>
          </dl>
          <p className="mt-6 text-sm text-stone-700 leading-relaxed">
            地図と詳しい来かたは、
            <Link href="/access" className={linkCls}>
              アクセス・駐車場
            </Link>
            のページにまとめています。
          </p>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="FAQ" ja="シニアの方のご質問" />
          <div className="mt-8 space-y-4">
            {FAQS.map((f) => (
              <div key={f.q} className="border border-sand-200 bg-cream-50 p-6">
                <h3 className="text-sm font-medium text-stone-800 mb-3 leading-snug tracking-wide">
                  <span className="font-en text-brown-500 mr-2" aria-hidden="true">
                    Q.
                  </span>
                  {f.q}
                </h3>
                <p className="text-sm text-stone-700 leading-loose">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== あわせて読みたい ===== */}
      <section className="py-16 lg:py-20 bg-sand-100">
        <div className="max-w-5xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Related" ja="あわせて読みたい" />
          <ul className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {RELATED.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="group block h-full border border-sand-200 bg-cream-50 p-5 hover:border-brown-300 transition-colors">
                  <span className="block text-sm font-medium text-stone-800 tracking-wide group-hover:text-brown-500">{l.label}</span>
                  <span className="mt-1.5 block text-xs text-stone-600 leading-relaxed">{l.desc}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <BookingPanel cta="seniors-bottom" />
    </>
  )
}
