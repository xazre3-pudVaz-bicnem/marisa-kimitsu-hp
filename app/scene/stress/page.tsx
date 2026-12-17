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
import { PHONE, PHONE_TEL, SHOP_INFO, SITE_NAME } from '@/lib/constants'
import { courseById } from '@/data/menu'

/*
 * 気分を切り替えたい日に：自分のための時間のとり方（短い時間・長めの時間）、来る前と受けたあと。
 * オーナーの指示：このページでは地名（市の名前）をタイトル・見出し・本文に書かない。
 * 気持ちや体への働きはうたわない（解消・発散・リセット などを使わない）。住所を含む SHOP_INFO の項目は使わない
 */

const head15 = courseById('head-15')
const b45 = courseById('body-45')
const b100 = courseById('body-100')
const hs90 = courseById('headset-90')

const TITLE = `気分を切り替えたい日に｜${SITE_NAME}`

export const metadata: Metadata = {
  title: TITLE,
  description: `仕事や家のことが続いた日に、少しだけ自分のための時間を。${head15.minutes}分のヘッドケアから、時間をかけるコースまで。営業${SHOP_INFO.hours}。来る前と、受けたあとの過ごし方もまとめました。`,
  keywords: ['気分転換 もみほぐし', 'ヘッドケア 15分', 'もみほぐし 自分の時間', 'ドライヘッドスパ 短時間'],
  openGraph: {
    title: TITLE,
    description: '少しだけ、自分のための時間を。短い時間で受けられるコースと、来る前・受けたあとの過ごし方。',
    url: '/scene/stress',
    siteName: SITE_NAME,
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
    locale: 'ja_JP',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: '/scene/stress' },
}

const FACTS = [`ヘッドケア ${head15.minutes}分から`, `最終受付 ${SHOP_INFO.lastOrder}`, '当日予約OK', '着替えあり']

const FAQS = [
  {
    q: '気分を切り替えたい日は、どのコースがいいですか？',
    a: `決まりはありません。使える時間で選んでください。短い時間なら${head15.name}（予約の枠は約${head15.slotMinutes}分）、時間をとれる日は${hs90.name}（${hs90.breakdown}）などがあります。`,
  },
  {
    q: '用事の合間の、短い時間でも受けられますか？',
    a: `${head15.name}なら、予約の枠は約${head15.slotMinutes}分です。空いている時刻は、公式WEB予約でコースを選んだあとの日時の画面で確かめられます。お電話でもお問い合わせいただけます。`,
  },
  {
    q: '受けたあとは、どう過ごせばいいですか？',
    a: 'ドリンクで、ひと息ついてからお帰りください。その日は予定を詰めこまず、ゆっくり過ごすのがおすすめです。車でお帰りのときは、少し休んでから運転してください。',
  },
]

const RELATED = [
  { label: 'ヘッドケア', href: '/menu/head', desc: '髪を濡らさないドライの頭のケア' },
  { label: 'ヘッドケアのガイド', href: '/guide/head-care', desc: '受ける前に知っておきたいこと' },
  { label: '眠る前のひとときに', href: '/scene/before-sleep', desc: '遅い時間に始められるコースの目安' },
  { label: '休日にゆっくり', href: '/scene/holiday', desc: '長めのコースと、一日の予定の立て方' },
  { label: '当日予約したい', href: '/scene/same-day', desc: '今日の空き状況を確かめる3つの方法' },
  { label: '施術のあとの過ごし方', href: '/guide/after-care', desc: '入浴やお酒など、その日の過ごし方' },
]

const linkCls = 'text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500'

export default function SceneStressPage() {
  return (
    <>
      <JsonLd data={faqSchema(FAQS)} />

      {/* ===== Hero ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: 'ご利用シーン', href: '/scene' }, { label: '気分を切り替えたい日に' }]} />
          <div className="mt-4 max-w-2xl">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">Time for Yourself</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800 leading-snug">
              気分を切り替えたい日に。
              <br />
              自分のための時間を
            </h1>
            <p className="mt-5 text-stone-700 text-sm leading-loose">
              仕事や家のことが続いて、気持ちに余裕がない日。少しのあいだ、横になって目を閉じる時間をつくってみませんか。
              短い時間で受けられるコースと、来る前・受けたあとの過ごし方をまとめました。
            </p>
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="お店の基本情報">
              {FACTS.map((f) => (
                <li key={f} className="text-xs tracking-wide text-brown-700 bg-cream-50 border border-sand-300 px-3 py-1.5">
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-col sm:flex-row gap-3" data-cta="stress-hero">
              <ReserveButton label="空き状況を見る・予約する" cta="stress-hero" />
              <a
                href={PHONE_TEL}
                className="inline-flex items-center justify-center px-7 py-3.5 text-sm tracking-widest border border-brown-400 text-brown-600 hover:bg-cream-50 transition-colors"
              >
                電話する（{PHONE}）
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* ===== 短い時間でも / 時間をとれる日は ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-6xl mx-auto px-5 lg:px-8 grid lg:grid-cols-[1.2fr_1fr] gap-10 lg:gap-14 items-start">
          <div>
            <SectionHeader en="Your Time" ja="使える時間に合わせて" />
            <div className="mt-8 space-y-4">
              <div className="border border-sand-200 bg-cream-50 p-6">
                <h3 className="text-base font-medium text-stone-800 mb-2 tracking-wide">短い時間でも</h3>
                <p className="text-sm text-stone-700 leading-loose">
                  {head15.name}は、予約の枠が約{head15.slotMinutes}分。{head15.summary}
                  買い物や用事の合間にも、組みこみやすい長さです。
                </p>
              </div>
              <div className="border border-sand-200 bg-cream-50 p-6">
                <h3 className="text-base font-medium text-stone-800 mb-2 tracking-wide">時間をとれる日は、長めに</h3>
                <p className="text-sm text-stone-700 leading-loose">
                  頭のケアまで受けるなら{hs90.name}（{hs90.breakdown}）。全身を時間をかけてほぐすなら、
                  計{b100.minutes}分のコース（{b100.breakdown}）があります。
                </p>
              </div>
              <div className="border border-sand-200 bg-cream-50 p-6">
                <h3 className="text-base font-medium text-stone-800 mb-2 tracking-wide">施術のあいだは、そのままで</h3>
                <p className="text-sm text-stone-700 leading-loose">
                  話さずに過ごしても、眠ってしまってもかまいません。強さと、ほぐしてほしい部位だけ、はじめにお伝えください。
                </p>
              </div>
            </div>
          </div>
          <figure className="lg:mt-16">
            <div className="relative aspect-[3/2] overflow-hidden">
              <Image
                src="/LINE_ALBUM_もみほぐしMARISA_260615_35.jpg"
                alt="白いリクライニングチェアとオットマンが置かれた、小さな部屋"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
            </div>
          </figure>
        </div>
      </section>

      {/* ===== 来る前に・受けたあとに ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Before & After" ja="来る前に、受けたあとに" />
          <dl className="mt-8 divide-y divide-sand-300 border-y border-sand-300">
            <div className="py-5 sm:grid sm:grid-cols-[8rem_1fr] sm:gap-6">
              <dt className="text-sm font-medium text-stone-800">予約</dt>
              <dd className="mt-1 sm:mt-0 text-sm text-stone-700 leading-relaxed">
                思い立った日でも、空いていれば予約できます。確かめ方は
                <Link href="/scene/same-day" className={linkCls}>
                  「当日予約したい」のページ
                </Link>
                にまとめています。
              </dd>
            </div>
            <div className="py-5 sm:grid sm:grid-cols-[8rem_1fr] sm:gap-6">
              <dt className="text-sm font-medium text-stone-800">服装</dt>
              <dd className="mt-1 sm:mt-0 text-sm text-stone-700 leading-relaxed">
                施術用の着替えは、お店に用意しています。仕事の服のままで大丈夫です。
              </dd>
            </div>
            <div className="py-5 sm:grid sm:grid-cols-[8rem_1fr] sm:gap-6">
              <dt className="text-sm font-medium text-stone-800">はじめに</dt>
              <dd className="mt-1 sm:mt-0 text-sm text-stone-700 leading-relaxed">
                ほぐしてほしい部位が決まらなければ、「おまかせ」でもかまいません。
              </dd>
            </div>
            <div className="py-5 sm:grid sm:grid-cols-[8rem_1fr] sm:gap-6">
              <dt className="text-sm font-medium text-stone-800">受けたあと</dt>
              <dd className="mt-1 sm:mt-0 text-sm text-stone-700 leading-relaxed">
                ドリンクのサービスがあります。ひと息ついてから、お帰りください。その日の過ごし方は
                <Link href="/guide/after-care" className={linkCls}>
                  施術のあとの過ごし方
                </Link>
                にまとめています。
              </dd>
            </div>
          </dl>
          <p className="mt-8 text-sm text-stone-700 leading-relaxed border border-sand-200 bg-cream-50 p-5">
            もみほぐしは医療ではありません。気持ちや体調のことで不安が続くときは、医療機関にご相談ください。
          </p>
        </div>
      </section>

      {/* ===== コース ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="Courses"
            ja="短い時間から、長めの時間まで"
            lead={`${b45.name}は、首・肩・背中・腰を中心にした短めのコースです。料金は税込です。`}
          />
          <div className="mt-10">
            <CourseCards ids={['head-15', 'body-45', 'headset-90']} cta="stress-courses" />
          </div>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="FAQ" ja="自分の時間をとりたい日のご質問" />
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
      <section className="py-16 lg:py-20 bg-cream-50">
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

      <BookingPanel cta="stress-bottom" />
    </>
  )
}
