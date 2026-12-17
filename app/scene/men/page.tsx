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
import { courseById } from '@/data/menu'

/*
 * 男性の方：ホットペッパービューティーの掲載「メンズにもオススメ」「女性スタッフ在籍」。男性スタッフがいるとは書かない。
 * 作った口コミ・「男性のお客様の声」は載せない（口コミは ReviewSummary の件数・平均だけ）
 */

const b70 = courseById('body-70')
const b100 = courseById('body-100')
const hs60 = courseById('headset-60')
const fs60 = courseById('footset-60')

export const metadata: Metadata = {
  title: '男性の方・メンズのもみほぐし｜MARISA 君津店',
  description: `男性の方もご利用いただけます。着替えはお店に用意があり、強さの好みは受付のときも施術の途中でも伝えられます。営業${SHOP_INFO.hours}・無料駐車場あり。コースの選び方も。`,
  keywords: ['君津 もみほぐし 男性', '君津 メンズ もみほぐし', '君津 リラクゼーション 男性', '君津 ヘッドスパ メンズ'],
  openGraph: {
    title: '男性の方・メンズのもみほぐし｜MARISA 君津店',
    description: '男性の方もご利用いただけます。服装・強さの伝え方・コースの選び方。',
    url: '/scene/men',
    siteName: SHOP_INFO.name,
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
    locale: 'ja_JP',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: '/scene/men' },
}

const FACTS = ['男性の方も', '女性スタッフ在籍', '着替えあり', `最終受付 ${SHOP_INFO.lastOrder}`, '無料駐車場']

const POINTS = [
  {
    title: '服装',
    body: '施術用の着替えは、お店に用意しています。スーツや作業着のままお越しください。予約の枠には、着替えの時間も入っています。',
  },
  {
    title: '強さ',
    body: '強め・弱めの好みは、受付のときにお伝えください。施術の途中でも変えられます。痛みが強いときは、我慢せずに声をかけてください。',
  },
  {
    title: 'スタッフ',
    body: '女性スタッフが在籍しています。男性の方も、ほかの方と同じメニュー・同じ料金で受けられます。',
  },
  {
    title: '時間と車',
    body: `営業は${SHOP_INFO.hours}。仕事のあとや、運動のあとの時間にも寄れます。駐車場は店舗前・店舗裏にあり、無料です。`,
  },
]

const CHOOSE = [
  { when: '全身をひととおり', course: `計${b70.minutes}分`, note: `${b70.breakdown}。はじめての方にも選びやすい長さです。` },
  { when: '時間をかけたい日', course: `計${b100.minutes}分`, note: `${b100.breakdown}。` },
  { when: '頭のケアも受けたい', course: hs60.name, note: `${hs60.breakdown}。` },
  { when: '足裏も受けたい', course: fs60.name, note: `${fs60.breakdown}。` },
]

const FAQS = [
  {
    q: '男性向けのメニューはありますか？',
    a: '男性向け・女性向けで分けたメニューはありません。どなたも同じメニュー・同じ料金です。ほぐしてほしい部位や強さをお伝えいただければ、それに合わせて進めます。',
  },
  {
    q: '肩や腰など、決まった部位を中心にほぐしてもらえますか？',
    a: `受付のときに、ほぐしてほしい部位をお伝えください。計${b70.minutes}分のコースは「${b70.breakdown}」で、10分をお好きな部位に使えます。強めがよいときも、そのときにお伝えください。`,
  },
  {
    q: '運動のあとに受けてもいいですか？',
    a: '受けていただけます。ほぐしてほしい部位を、受付のときにお伝えください。痛み・しびれ・発熱など体調に不安があるときは、医療機関にご相談ください。',
  },
]

const RELATED = [
  { label: '仕事帰りに', href: '/scene/after-work', desc: 'コースごとの、終わる時間の目安' },
  { label: '夜遅くに', href: '/scene/night', desc: '閉店までに収まるコースの、開始の時刻の目安' },
  { label: '運動のあと', href: '/symptom/sports', desc: '体を動かした日の、コースの選び方' },
  { label: 'デスクワークのあと', href: '/symptom/desk-work', desc: '座りっぱなしの日の、コースの選び方' },
  { label: 'もみほぐし', href: '/menu/body-care', desc: '45分から120分までの、もみほぐしのコース' },
  { label: 'スタッフ', href: '/staff', desc: '施術を担当するスタッフの紹介' },
]

const linkCls = 'text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500'

export default function SceneMenPage() {
  return (
    <>
      <JsonLd data={faqSchema(FAQS)} />

      {/* ===== Hero ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: 'ご利用シーン', href: '/scene' }, { label: '男性の方' }]} />
          <div className="mt-4 max-w-2xl">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">For Men</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800 leading-snug">
              男性の方も、どうぞ。
              <br />
              服装・強さ・コースのこと
            </h1>
            <p className="mt-5 text-stone-700 text-sm leading-loose">
              男性の方もご利用いただけます。ホットペッパービューティーのお店の紹介でも、「メンズにもオススメ」と掲載しています。
              はじめての方が気にしやすい服装・強さ・コースの選び方を、順にまとめました。
            </p>
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="お店の基本情報">
              {FACTS.map((f) => (
                <li key={f} className="text-xs tracking-wide text-brown-700 bg-cream-50 border border-sand-300 px-3 py-1.5">
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-col sm:flex-row gap-3" data-cta="men-hero">
              <ReserveButton label="空き状況を見る・予約する" cta="men-hero" />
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

      {/* ===== はじめてのときに気になること ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-6xl mx-auto px-5 lg:px-8 grid lg:grid-cols-[1.2fr_1fr] gap-10 lg:gap-14 items-start">
          <div>
            <SectionHeader en="First Visit" ja="はじめてのときに気になること" />
            <dl className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {POINTS.map((p) => (
                <div key={p.title} className="border border-sand-200 bg-cream-50 p-6">
                  <dt className="text-base font-medium text-stone-800 mb-2 tracking-wide">{p.title}</dt>
                  <dd className="text-sm text-stone-700 leading-loose">{p.body}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-sm text-stone-700 leading-relaxed">
              受付からお会計までの流れは、
              <Link href="/first" className={linkCls}>
                初めての方へ
              </Link>
              にまとめています。
            </p>
          </div>
          <figure className="lg:mt-16">
            <div className="relative aspect-[3/2] overflow-hidden">
              <Image
                src="/LINE_ALBUM_もみほぐしMARISA_260615_18.jpg"
                alt="受付のカウンター席と、奥に見える施術ベッド"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
            </div>
            <figcaption className="mt-2 text-xs text-stone-600">受付のカウンター。奥が施術のスペースです。</figcaption>
          </figure>
        </div>
      </section>

      {/* ===== コース ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="Courses"
            ja="コースの選び方"
            lead="時間と、ほぐしてほしい部位で選んでください。料金は税込です。"
          />
          <div className="mt-10">
            <CourseCards ids={['body-70', 'body-100', 'headset-60', 'footset-60']} cta="men-courses" columns={2} />
          </div>
          <div className="mt-12 max-w-3xl">
            <h3 className="text-lg font-light tracking-wide text-stone-800">選び方の目安</h3>
            <dl className="mt-5 divide-y divide-sand-300 border-y border-sand-300">
              {CHOOSE.map((row) => (
                <div key={row.when} className="py-4 sm:grid sm:grid-cols-[10rem_1fr] sm:gap-6">
                  <dt className="text-sm font-medium text-stone-800">{row.when}</dt>
                  <dd className="mt-1 sm:mt-0 text-sm text-stone-700 leading-relaxed">
                    <span className="text-stone-800">{row.course}</span>。{row.note}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-sm text-stone-700 leading-relaxed">
              ほぐしてほしい部位が決まっているときは、
              <Link href="/symptom/stiff-shoulder" className={linkCls}>
                肩・首まわり
              </Link>
              ・
              <Link href="/symptom/lower-back" className={linkCls}>
                腰・背中まわり
              </Link>
              ・
              <Link href="/symptom/sports" className={linkCls}>
                運動のあと
              </Link>
              のページもどうぞ。
            </p>
          </div>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="FAQ" ja="男性の方のご質問" />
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

      <BookingPanel cta="men-bottom" />
    </>
  )
}
