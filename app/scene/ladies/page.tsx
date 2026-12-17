import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import Breadcrumb from '@/components/ui/Breadcrumb'
import SectionHeader from '@/components/ui/SectionHeader'
import ReserveButton from '@/components/ui/ReserveButton'
import CourseCards from '@/components/sections/CourseCards'
import ReviewSummary from '@/components/sections/ReviewSummary'
import BookingPanel from '@/components/sections/BookingPanel'
import JsonLd from '@/components/seo/JsonLd'
import { faqSchema } from '@/lib/schema'
import { PHONE, PHONE_TEL, SHOP_INFO } from '@/lib/constants'
import { NOMINATION_FEE, courseById, yen } from '@/data/menu'

/*
 * 女性の方：ホットペッパービューティーの掲載「女性スタッフ在籍・着替えあり・ドリンクサービスあり」、
 * クーポンページの注意書き（妊娠中・おけが・咳やくしゃみが続く方はお断りする場合がある）。
 * 全員が女性スタッフとは書かない。仕切り・個室・防犯など、確かめていないことは書かない
 */

const b70 = courseById('body-70')
const hs90 = courseById('headset-90')
const fs60 = courseById('footset-60')

export const metadata: Metadata = {
  title: '女性の方へ（女性スタッフ在籍）｜MARISA 君津店',
  description: `女性スタッフが在籍しています。着替えとドリンクのサービスがあり、ヘッドケアは髪を濡らさないドライ。営業${SHOP_INFO.hours}、無料駐車場は店舗前と店舗裏に。受けられない場合のことも。`,
  keywords: ['君津 もみほぐし 女性', '君津 女性スタッフ もみほぐし', '君津 ヘッドスパ 女性', '君津 リラクゼーション 女性一人'],
  openGraph: {
    title: '女性の方へ（女性スタッフ在籍）｜MARISA 君津店',
    description: '女性スタッフ在籍・着替えあり。店内のこと、夜に一人で来るときのこと、受けられない場合のこと。',
    url: '/scene/ladies',
    siteName: SHOP_INFO.name,
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
    locale: 'ja_JP',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: '/scene/ladies' },
}

const FACTS = ['女性スタッフ在籍', '着替えあり', 'ドリンクサービス', `ベッド${SHOP_INFO.beds}台`, '無料駐車場', `最終受付 ${SHOP_INFO.lastOrder}`]

const SALON = [
  {
    title: '女性スタッフが在籍',
    body: `担当を決めたいときは、指名ができます（指名料${yen(NOMINATION_FEE)}）。指名しないときは、その時間に出勤しているスタッフが担当します。`,
  },
  {
    title: '着替えとドリンク',
    body: '施術用の着替えは、お店に用意しています。予約の枠には、着替えの時間も入っています。ドリンクのサービスもあります。',
  },
  {
    title: 'ヘッドケアはドライ',
    body: 'ヘッドケアは、髪を濡らさないドライのケアです。もみほぐしと一緒に受けるなら、ヘッドケアが15分つくヘッドセットがあります。',
  },
]

const FAQS = [
  {
    q: '女性のスタッフに担当してもらえますか？',
    a: `女性スタッフが在籍しています。担当のスタッフを決めたいときは、指名ができます（指名料${yen(NOMINATION_FEE)}）。公式WEB予約では、日時を選ぶ画面で指名を選べます。`,
  },
  {
    q: '妊娠中でも受けられますか？',
    a: '妊娠中の方は、お断りする場合があります。おけがのある方、咳・くしゃみが続いている方も同じです。ご予約の前に、お電話でご相談ください。',
  },
  {
    q: 'ヘッドケアのとき、髪は濡れますか？',
    a: `濡れません。髪を濡らさないドライのケアです。もみほぐしと一緒に受けるなら、ヘッドセット（${hs90.name}は${hs90.breakdown}）があります。`,
  },
]

const RELATED = [
  { label: '店内のご案内', href: '/salon', desc: '外観から施術のスペースまで、写真で' },
  { label: 'スタッフ紹介', href: '/staff', desc: '施術を担当するスタッフと、指名のこと' },
  { label: 'ヘッドケア', href: '/menu/head', desc: '髪を濡らさないドライの頭のケア' },
  { label: 'ヘッドケアのガイド', href: '/guide/head-care', desc: '受ける前に知っておきたいこと' },
  { label: 'ペア・ご家族で', href: '/scene/pair', desc: 'ご友人やご家族と、同じ時間に受けたいとき' },
  { label: '美容鍼（美顔鍼）', href: '/menu/beauty-acupuncture', desc: 'はり師・きゅう師の資格を持つスタッフが担当' },
]

const linkCls = 'text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500'

export default function SceneLadiesPage() {
  return (
    <>
      <JsonLd data={faqSchema(FAQS)} />

      {/* ===== Hero ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: 'ご利用シーン', href: '/scene' }, { label: '女性の方' }]} />
          <div className="mt-4 max-w-2xl">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">For Ladies</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800 leading-snug">
              女性の方へ。
              <br />
              女性スタッフ在籍・着替えもご用意
            </h1>
            <p className="mt-5 text-stone-700 text-sm leading-loose">
              女性スタッフが在籍しています。施術用の着替えはお店に用意しているので、仕事帰りの服のままで大丈夫です。
              店内のこと、夜に一人で来るときのこと、受けられない場合のことをまとめました。
            </p>
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="お店の基本情報">
              {FACTS.map((f) => (
                <li key={f} className="text-xs tracking-wide text-brown-700 bg-cream-50 border border-sand-300 px-3 py-1.5">
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-col sm:flex-row gap-3" data-cta="ladies-hero">
              <ReserveButton label="空き状況を見る・予約する" cta="ladies-hero" />
              <a
                href={PHONE_TEL}
                className="inline-flex items-center justify-center px-7 py-3.5 text-sm tracking-widest border border-brown-400 text-brown-600 hover:bg-cream-50 transition-colors"
              >
                電話する（{PHONE}）
              </a>
            </div>
            <div className="mt-5">
              <ReviewSummary compact />
            </div>
          </div>
        </div>
      </div>

      {/* ===== 店内のこと ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-6xl mx-auto px-5 lg:px-8 grid lg:grid-cols-[1.2fr_1fr] gap-10 lg:gap-14 items-start">
          <div>
            <SectionHeader en="In the Salon" ja="店内のこと" lead={`ベッドは${SHOP_INFO.beds}台です。`} />
            <div className="mt-8 space-y-4">
              {SALON.map((s) => (
                <div key={s.title} className="border border-sand-200 bg-cream-50 p-6">
                  <h3 className="text-base font-medium text-stone-800 mb-2 tracking-wide">{s.title}</h3>
                  <p className="text-sm text-stone-700 leading-loose">{s.body}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-sm text-stone-700 leading-relaxed">
              店内の写真は、
              <Link href="/salon" className={linkCls}>
                店内のご案内
              </Link>
              にまとめています。
            </p>
          </div>
          <figure className="lg:mt-16">
            <div className="relative aspect-[3/2] overflow-hidden">
              <Image
                src="/LINE_ALBUM_もみほぐしMARISA_260615_31.jpg"
                alt="白いカーテンが下がった施術のスペースと、壁ぎわのカウンターに並ぶ2脚の椅子"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
            </div>
          </figure>
        </div>
      </section>

      {/* ===== 夜に一人で来るとき ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="After Dark"
            ja="夜に、一人で来るとき"
            lead={`営業は${SHOP_INFO.hours}です。仕事のあとや、家のことが終わってからの時間にも予約できます。`}
          />
          <dl className="mt-8 divide-y divide-sand-300 border-y border-sand-300">
            <div className="py-5 sm:grid sm:grid-cols-[8rem_1fr] sm:gap-6">
              <dt className="text-sm font-medium text-stone-800">駐車場</dt>
              <dd className="mt-1 sm:mt-0 text-sm text-stone-700 leading-relaxed">
                無料の駐車場が、店舗前と店舗裏にあります。{SHOP_INFO.parkingDetail}
              </dd>
            </div>
            <div className="py-5 sm:grid sm:grid-cols-[8rem_1fr] sm:gap-6">
              <dt className="text-sm font-medium text-stone-800">目印</dt>
              <dd className="mt-1 sm:mt-0 text-sm text-stone-700 leading-relaxed">{SHOP_INFO.landmark}</dd>
            </div>
            <div className="py-5 sm:grid sm:grid-cols-[8rem_1fr] sm:gap-6">
              <dt className="text-sm font-medium text-stone-800">予約</dt>
              <dd className="mt-1 sm:mt-0 text-sm text-stone-700 leading-relaxed">
                最終受付は{SHOP_INFO.lastOrder}です。遅い時間に受けられるコースの目安は、
                <Link href="/scene/night" className={linkCls}>
                  「夜遅くに」のページ
                </Link>
                にまとめています。
              </dd>
            </div>
            <div className="py-5 sm:grid sm:grid-cols-[8rem_1fr] sm:gap-6">
              <dt className="text-sm font-medium text-stone-800">帰り道</dt>
              <dd className="mt-1 sm:mt-0 text-sm text-stone-700 leading-relaxed">
                受けたあとは、少し休んでから車を出してください。
                <Link href="/guide/after-care" className={linkCls}>
                  施術のあとの過ごし方
                </Link>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* ===== 受けられない場合 ===== */}
      <section className="py-16 lg:py-20 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Before Booking" ja="ご予約の前に" />
          <div className="mt-8 border border-sand-200 bg-sand-100 p-6 space-y-3 text-sm text-stone-700 leading-loose">
            <p>妊娠中の方、おけがのある方、咳・くしゃみが続いている方は、お断りする場合があります。</p>
            <p>
              体調に不安があるときは、ご予約の前にお電話（
              <a href={PHONE_TEL} className={linkCls}>
                {PHONE}
              </a>
              ）でご相談ください。
            </p>
            <p>痛み・しびれ・発熱など体調に不安があるときは、医療機関にご相談ください。</p>
          </div>
        </div>
      </section>

      {/* ===== コース ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="Courses"
            ja="コースの選び方"
            lead="時間と、受けたいケアで選んでください。料金は税込です。"
          />
          <div className="mt-10">
            <CourseCards ids={['body-70', 'headset-90', 'footset-60']} cta="ladies-courses" />
          </div>
          <dl className="mt-12 max-w-3xl divide-y divide-sand-300 border-y border-sand-300">
            <div className="py-4 sm:grid sm:grid-cols-[11rem_1fr] sm:gap-6">
              <dt className="text-sm font-medium text-stone-800">全身をひととおり</dt>
              <dd className="mt-1 sm:mt-0 text-sm text-stone-700 leading-relaxed">
                計{b70.minutes}分のコース。{b70.breakdown}です。
              </dd>
            </div>
            <div className="py-4 sm:grid sm:grid-cols-[11rem_1fr] sm:gap-6">
              <dt className="text-sm font-medium text-stone-800">頭のケアまで</dt>
              <dd className="mt-1 sm:mt-0 text-sm text-stone-700 leading-relaxed">
                {hs90.name}。{hs90.breakdown}です。
              </dd>
            </div>
            <div className="py-4 sm:grid sm:grid-cols-[11rem_1fr] sm:gap-6">
              <dt className="text-sm font-medium text-stone-800">足裏まで</dt>
              <dd className="mt-1 sm:mt-0 text-sm text-stone-700 leading-relaxed">
                {fs60.name}。{fs60.breakdown}です。
              </dd>
            </div>
          </dl>
          <p className="mt-6 max-w-3xl text-sm text-stone-700 leading-relaxed">
            ほかのコースは
            <Link href="/menu" className={linkCls}>
              メニュー・料金
            </Link>
            に、ほぐしてほしい部位からの選び方は
            <Link href="/symptom" className={linkCls}>
              部位・場面から選ぶ
            </Link>
            にまとめています。
          </p>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="FAQ" ja="女性の方のご質問" />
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

      <BookingPanel cta="ladies-bottom" />
    </>
  )
}
