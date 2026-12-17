import type { Metadata } from 'next'
import Link from 'next/link'
import Breadcrumb from '@/components/ui/Breadcrumb'
import SectionHeader from '@/components/ui/SectionHeader'
import CourseCards from '@/components/sections/CourseCards'
import CourseFinder, { type FinderCourse } from '@/components/sections/CourseFinder'
import BookingPanel from '@/components/sections/BookingPanel'
import JsonLd from '@/components/seo/JsonLd'
import { faqSchema } from '@/lib/schema'
import { ACUPUNCTURE_SCHEDULE, BMERIT_URL, HPB_COUPON_URL, SHOP_INFO } from '@/lib/constants'
import {
  COURSES,
  CATEGORY_LABELS,
  MENU_VERIFIED_AT,
  NOMINATION_FEE,
  coursesBy,
  courseById,
  yen,
  SIGNATURE_COURSE_ID,
  type CourseCategory,
} from '@/data/menu'

const signature = courseById(SIGNATURE_COURSE_ID)
const minOf = (cat: CourseCategory) => Math.min(...coursesBy(cat).map((c) => c.price))

export const metadata: Metadata = {
  title: 'メニュー・料金｜もみほぐし・ドライヘッドスパ・足つぼ｜MARISA 君津店',
  description: `もみほぐし45分${yen(courseById('body-45').price)}、60分＋10分サービスの計70分${yen(signature.price)}、ヘッドセット${yen(minOf('headset'))}〜、足つぼセット${yen(minOf('footset'))}〜。料金はすべて税込。時間と予算からコースを選べます。君津市杢師・夜0時まで営業。`,
  keywords: ['君津 もみほぐし 料金', '君津 もみほぐし メニュー', '君津 ドライヘッドスパ 料金', '君津 足つぼ 料金', 'もみほぐし 何分', '君津 美顔鍼 料金'],
  openGraph: {
    siteName: SHOP_INFO.name,
    title: 'メニュー・料金｜MARISA 君津店',
    description: `もみほぐし 計70分${yen(signature.price)}ほか。料金はすべて税込。時間と予算からコースを選べます。`,
    url: '/menu',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
    locale: 'ja_JP',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: '/menu' },
}

const verifiedLabel = (() => {
  const [y, m, d] = MENU_VERIFIED_AT.split('-').map(Number)
  return `${y}年${m}月${d}日`
})()

// 絞り込みに渡すコース（鍼灸・美容鍼・耳つぼ・オプションは別の欄）
const FOCUS_OF: Partial<Record<CourseCategory, FinderCourse['focus']>> = {
  body: 'body',
  headset: 'head-set',
  footset: 'foot-set',
  head: 'head-only',
  foot: 'foot-only',
}
const finderCourses: FinderCourse[] = COURSES.filter((c) => FOCUS_OF[c.category]).map((c) => ({
  id: c.id,
  name: c.name,
  minutes: c.minutes,
  slotMinutes: c.slotMinutes,
  price: c.price,
  focus: FOCUS_OF[c.category]!,
  breakdown: c.breakdown,
  href: c.href,
  badge: c.badge,
  perk: c.perk,
}))

const SECTIONS: { cat: CourseCategory; en: string; href: string; lead: string }[] = [
  {
    cat: 'body',
    en: 'Body Care',
    href: '/menu/body-care',
    lead: '首・肩・背中・腰・脚まで、手でほぐすコースです。60分と90分のコースは、お好きな部位に10分のサービスが付きます。',
  },
  {
    cat: 'headset',
    en: 'Head Set',
    href: '/menu/set',
    lead: 'もみほぐしのあとに、髪を濡らさない頭のケア（ドライヘッドスパ）を15分。',
  },
  {
    cat: 'footset',
    en: 'Foot Set',
    href: '/menu/set',
    lead: 'もみほぐしに、足裏・ふくらはぎのケアを30分。',
  },
  {
    cat: 'head',
    en: 'Head Care',
    href: '/menu/head',
    lead: '頭のケアだけを受けたいときに。髪を濡らさないので、そのままお帰りいただけます。',
  },
  {
    cat: 'foot',
    en: 'Foot Reflexology',
    href: '/menu/foot',
    lead: '足裏を中心にほぐすコース。60分はふくらはぎまで時間をかけます。',
  },
]

const PRICE_FAQ = [
  {
    q: '「60分＋10分サービス（計70分）」とは何ですか？',
    a: `もみほぐし60分に、お好きな部位を10分足したコースです（${yen(signature.price)}・税込）。公式WEB予約の「ご予約特典」のコースで、ホットペッパービューティーでは対象のクーポンからご予約いただけます。90分のコースにも同じ10分が付きます（計100分）。`,
  },
  {
    q: '公式WEB予約とホットペッパービューティーで料金は違いますか？',
    a: 'このページの料金は、公式WEB予約の料金です。ホットペッパービューティーには、新規の方向け・2回目以降の方向けなど、条件の違うクーポンがあります。料金と条件は、それぞれの予約の画面でご確認ください。',
  },
  {
    q: '予約の画面の時間が、コースの時間より長いのはなぜですか？',
    a: '予約の枠は、お着替えやご希望をうかがう時間を含めた目安です。たとえば計70分のコースは、約90分の枠で予約します。',
  },
  {
    q: '指名料はかかりますか？',
    a: `スタッフを指名する場合は、指名料${yen(NOMINATION_FEE)}がかかります。指名しない場合はかかりません。`,
  },
  {
    q: '支払い方法は？',
    a: `${SHOP_INFO.payment.join('・')}がご利用いただけます。`,
  },
]

export default function MenuPage() {
  const acu = coursesBy('acupuncture')
  const beauty = courseById('beauty')
  return (
    <>
      <JsonLd data={faqSchema(PRICE_FAQ)} />

      {/* ===== Page Header ===== */}
      <div className="bg-sand-100 pt-24 pb-12 lg:pt-32 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: 'メニュー・料金' }]} />
          <div className="mt-4 grid lg:grid-cols-[1.3fr_1fr] gap-8 items-end">
            <div>
              <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">Menu &amp; Price</p>
              <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800">メニュー・料金</h1>
              <p className="mt-4 text-stone-700 text-sm leading-loose max-w-2xl">
                もみほぐし・ヘッドケア（ドライヘッドスパ）・足つぼと、その組み合わせのコースです。
                料金はすべて税込。時間とご予算から選べます。鍼灸・美容鍼は国家資格を持つスタッフが担当します。
              </p>
            </div>
            <div data-course={signature.id} className="bg-cream-50 border border-brown-300 p-5" data-cta="menu-signature">
              <p className="text-xs tracking-widest text-brown-600">はじめての方にも選びやすいコース</p>
              <p className="mt-1 text-base font-medium text-stone-800">{signature.name}</p>
              <p className="mt-1 flex items-baseline gap-2">
                <span className="font-en text-3xl text-brown-600">{yen(signature.price)}</span>
                <span className="text-xs text-stone-600">税込・ご予約の枠 約{signature.slotMinutes}分</span>
              </p>
              <p className="mt-2 text-xs text-stone-600 leading-relaxed">{signature.condition}</p>
              <a
                href={BMERIT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center justify-center bg-brown-500 text-cream-50 text-xs tracking-widest px-5 py-2.5 hover:bg-brown-600"
              >
                空き状況を見る・予約する
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* ===== Category Links ===== */}
      <nav aria-label="メニューの種類" className="py-8 bg-cream-50 border-b border-sand-200">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'もみほぐし', href: '/menu/body-care', sub: 'Body Care' },
            { label: 'ヘッドケア', href: '/menu/head', sub: 'Dry Head Spa' },
            { label: '足つぼ・リフレ', href: '/menu/foot', sub: 'Foot Reflexology' },
            { label: 'セットコース', href: '/menu/set', sub: 'Set Course' },
            { label: '鍼灸メニュー', href: '/menu/acupuncture', sub: 'Acupuncture' },
            { label: '美容鍼', href: '/menu/beauty-acupuncture', sub: 'Beauty Acupuncture' },
          ].map((item) => (
            <Link key={item.href} href={item.href} className="border border-sand-200 bg-cream-50 p-4 hover:border-brown-300 transition-colors">
              <p className="font-en text-[11px] tracking-widest text-brown-500 mb-1">{item.sub}</p>
              <p className="text-sm font-medium text-stone-800 tracking-wide">{item.label}</p>
            </Link>
          ))}
        </div>
      </nav>

      {/* ===== Finder ===== */}
      <section id="finder" className="py-16 lg:py-20 bg-cream-100 scroll-mt-20" aria-labelledby="finder-title">
        <div className="max-w-5xl mx-auto px-5 lg:px-8">
          <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-2">Course Finder</p>
          <h2 id="finder-title" className="text-2xl lg:text-3xl font-light tracking-wide text-stone-800 mb-3">
            時間とご予算から選ぶ
          </h2>
          <p className="text-sm text-stone-700 leading-relaxed mb-8 max-w-2xl">
            空いている時間と、ほぐしたいところ、ご予算を選ぶと、合うコースが料金の安い順に並びます。
            迷ったら計70分のコースから。強さや部位は、当日に遠慮なくお伝えください。
          </p>
          <CourseFinder courses={finderCourses} />
        </div>
      </section>

      {/* ===== Menu by category ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 space-y-20">
          {SECTIONS.map((s) => (
            <div key={s.cat} id={s.cat}>
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
                <div>
                  <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-1">{s.en}</p>
                  <h2 className="text-2xl font-light tracking-wide text-stone-800">{CATEGORY_LABELS[s.cat]}</h2>
                  <p className="mt-2 text-sm text-stone-700 leading-loose max-w-xl">{s.lead}</p>
                </div>
                <Link href={s.href} className="text-xs tracking-widest text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500 shrink-0">
                  {CATEGORY_LABELS[s.cat].replace(/（.*）/, '')}の詳しい案内 →
                </Link>
              </div>
              <CourseCards ids={coursesBy(s.cat).map((c) => c.id)} cta={`menu-${s.cat}`} showDetailLink={false} />
            </div>
          ))}
        </div>
      </section>

      {/* ===== Acupuncture ===== */}
      <section className="py-16 lg:py-24 bg-sand-100" id="acupuncture">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-2">Acupuncture</p>
          <h2 className="text-2xl font-light text-stone-800 tracking-wide">鍼灸・美容鍼</h2>
          <p className="mt-3 text-sm text-stone-700 leading-loose max-w-2xl">
            国家資格（はり師・きゅう師）を持つスタッフ「なお」が担当します。ご予約は公式WEB予約・お電話のみです（ホットペッパービューティーでは受け付けていません）。
          </p>
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-stone-700">
            {ACUPUNCTURE_SCHEDULE.map((s) => (
              <li key={s.day}>
                {s.day}：{s.time}
              </li>
            ))}
          </ul>
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <Link href="/menu/acupuncture" className="group bg-cream-50 border border-sand-200 p-7 hover:border-brown-300 transition-colors">
              <p className="font-en text-[11px] tracking-widest text-brown-500">Acupuncture</p>
              <h3 className="mt-1 text-lg font-light text-stone-800 tracking-wide">鍼灸メニュー</h3>
              <ul className="mt-4 space-y-1.5 text-sm text-stone-700">
                {acu.map((c) => (
                  <li key={c.id} className="flex justify-between gap-4">
                    <span>{c.name}</span>
                    <span className="font-en text-base text-brown-600">{yen(c.price)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-xs tracking-widest text-brown-600 group-hover:text-brown-500">流れ・注意点を見る →</p>
            </Link>
            <Link href="/menu/beauty-acupuncture" className="group bg-cream-50 border border-sand-200 p-7 hover:border-brown-300 transition-colors">
              <p className="font-en text-[11px] tracking-widest text-brown-500">Beauty Acupuncture</p>
              <h3 className="mt-1 text-lg font-light text-stone-800 tracking-wide">美容鍼（美顔鍼）</h3>
              <ul className="mt-4 space-y-1.5 text-sm text-stone-700">
                <li className="flex justify-between gap-4">
                  <span>{beauty.name}</span>
                  <span className="font-en text-base text-brown-600">{yen(beauty.price)}</span>
                </li>
              </ul>
              <p className="mt-3 text-xs text-stone-600 leading-relaxed">お顔まわりに細い鍼を用いる、美容を目的としたメニューです。</p>
              <p className="mt-5 text-xs tracking-widest text-brown-600 group-hover:text-brown-500">流れ・注意点を見る →</p>
            </Link>
          </div>
        </div>
      </section>

      {/* ===== Price notes ===== */}
      <section className="py-16 lg:py-20 bg-cream-50" aria-labelledby="price-notes">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Price Notes" ja="料金について" />
          <ul className="mt-8 space-y-3 text-sm text-stone-700 leading-relaxed list-disc pl-5">
            <li>料金はすべて税込です（{verifiedLabel}に公式WEB予約の掲載で確かめた料金）。</li>
            <li>
              「60分＋10分サービス（計70分）」「90分＋10分サービス（計100分）」は、公式WEB予約の「ご予約特典」のコースです。
              ホットペッパービューティーでは、
              <a href={HPB_COUPON_URL} target="_blank" rel="noopener noreferrer" className="text-brown-600 underline underline-offset-2">
                クーポンのページ
              </a>
              の対象のクーポンからご予約ください（条件はクーポンごとに異なります）。
            </li>
            <li>スタッフを指名する場合は、指名料{yen(NOMINATION_FEE)}がかかります。</li>
            <li>予約の枠の時間は、お着替えやご希望をうかがう時間を含めた目安です。</li>
            <li>お支払い：{SHOP_INFO.payment.join('・')}</li>
          </ul>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="py-16 lg:py-20 bg-cream-100" aria-labelledby="menu-faq">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="FAQ" ja="料金・コースのよくある質問" />
          <dl className="mt-8 divide-y divide-sand-200 border-y border-sand-200">
            {PRICE_FAQ.map((f) => (
              <div key={f.q} className="py-5">
                <dt className="font-medium text-stone-800">{f.q}</dt>
                <dd className="mt-2 text-sm text-stone-700 leading-relaxed">{f.a}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <Link href="/guide/course-selection" className="text-brown-600 border-b border-brown-300 pb-px">
              コースの選び方
            </Link>
            <Link href="/first" className="text-brown-600 border-b border-brown-300 pb-px">
              初めての方へ
            </Link>
            <Link href="/faq" className="text-brown-600 border-b border-brown-300 pb-px">
              よくある質問
            </Link>
          </div>
        </div>
      </section>

      <BookingPanel cta="menu-bottom" />
    </>
  )
}
