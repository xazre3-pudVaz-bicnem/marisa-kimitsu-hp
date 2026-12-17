import type { Metadata } from 'next'
import Link from 'next/link'
import Breadcrumb from '@/components/ui/Breadcrumb'
import SectionHeader from '@/components/ui/SectionHeader'
import BookingPanel from '@/components/sections/BookingPanel'
import JsonLd from '@/components/seo/JsonLd'
import { faqSchema } from '@/lib/schema'
import { PHONE, SHOP_INFO } from '@/lib/constants'
import { MENU_VERIFIED_AT } from '@/data/menu'

/*
 * ガイドの一覧（2026-12-16 に作り直し）。ガイドは6本：
 * もみほぐしとは（整体との違い・期待できること・君津での選び方を吸収）／コースの選び方／ヘッドケア／足つぼ／通う間隔／施術のあと。
 * 料金ガイドは /menu へ 308（data/redirects.json）
 */

const PATH = '/guide'
const TITLE = 'もみほぐしのガイド｜MARISA 君津店'
const DESCRIPTION =
  'もみほぐしとは何か、コースの選び方、ヘッドケア（ドライヘッドスパ）、足つぼ、施術のあとの過ごし方、通う間隔。はじめての方が迷いやすいことを、君津市杢師のMARISA 君津店が6つのガイドにまとめました。'

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ['もみほぐし ガイド', 'もみほぐし とは', 'もみほぐし コース 選び方', 'ドライヘッドスパ とは', '足つぼ リフレクソロジー', 'もみほぐし 頻度'],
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

const verifiedLabel = (() => {
  const [y, m, d] = MENU_VERIFIED_AT.split('-').map(Number)
  return `${y}年${m}月${d}日`
})()

const GUIDES = [
  {
    href: '/guide/what-is-momihogushi',
    en: 'About',
    label: 'もみほぐしとは',
    desc: '手で全身をほぐすリラクゼーションの時間です。国家資格の施術や鍼灸との違い、受けられない場合もまとめました。',
  },
  {
    href: '/guide/course-selection',
    en: 'Courses',
    label: 'コースの選び方',
    desc: '45分から120分まで、時間・ほぐしたい部位・セットで選ぶ考え方。料金と予約の枠を表で比べられます。',
  },
  {
    href: '/guide/head-care',
    en: 'Head Care',
    label: 'ヘッドケア（ドライヘッドスパ）とは',
    desc: '髪を濡らさずに、頭皮・側頭部・首の付け根を手でほぐすケア。単体のコースとヘッドセットの違いも。',
  },
  {
    href: '/guide/foot-reflexology',
    en: 'Foot Reflexology',
    label: '足つぼ・リフレクソロジーとは',
    desc: '足裏からふくらはぎまでを手でほぐす時間。強さの伝え方と、単体と足つぼセットの違い。',
  },
  {
    href: '/guide/after-care',
    en: 'After Care',
    label: '施術のあとの過ごし方',
    desc: '水分をとってゆっくり過ごすこと、当日の入浴やお酒の考え方、翌日にだるさを感じたときのこと。',
  },
  {
    href: '/guide/frequency',
    en: 'Frequency',
    label: '通う間隔の考え方',
    desc: '通う間隔に決まりはありません。予定とご予算に合わせた通い方と、続けて予約する方法。',
  },
]

const faqs = [
  {
    q: 'はじめてです。どのガイドから読めばいいですか？',
    a: '「もみほぐしとは」と「コースの選び方」から読むと、当日の流れとコースの違いがつかめます。予約から帰るまでの流れは「初めての方へ」のページにまとめています。',
  },
  {
    q: 'ガイドに出ている料金は、いつの情報ですか？',
    a: `${verifiedLabel}に、公式WEB予約とホットペッパービューティーの掲載で確かめた料金です。変わることがあるため、ご予約の画面の表示もあわせてご確認ください。`,
  },
  {
    q: 'ガイドに無いことを聞きたいときは、どうすればいいですか？',
    a: `「よくある質問」のページをご覧いただくか、お電話（${PHONE}）でお尋ねください。`,
  },
]

const related = [
  { href: '/first', label: '初めての方へ', note: '予約から帰るまでの流れ' },
  { href: '/faq', label: 'よくある質問', note: '予約・当日・お支払いなど' },
  { href: '/menu', label: 'メニュー・料金', note: 'すべてのコースと料金' },
  { href: '/symptom', label: '部位・場面から選ぶ', note: 'ほぐしたい部位や場面ごとのご案内' },
  { href: '/scene', label: 'ご利用シーン', note: '仕事帰り・夜・休日など' },
  { href: '/access', label: 'アクセス・駐車場', note: '地図と、駐車場の停め方' },
]

export default function GuideIndexPage() {
  return (
    <>
      <JsonLd data={faqSchema(faqs)} />

      {/* ===== ページの見出し ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: 'ガイド' }]} />
          <div className="mt-4">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">Guide</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800 leading-snug">もみほぐしのガイド</h1>
            <p className="mt-4 text-stone-700 text-sm leading-loose max-w-2xl">
              はじめての方が迷いやすいことを、6つのガイドにまとめました。もみほぐしとは何か、コースの選び方、施術のあとの過ごし方まで、読みたいところからどうぞ。
            </p>
          </div>
        </div>
      </div>

      {/* ===== ガイドの一覧 ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Guides" ja="ガイドの一覧" lead="はじめての方は、上から順に読むと当日の流れがつかめます。" />
          <ol className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {GUIDES.map((g, i) => (
              <li key={g.href}>
                <Link
                  href={g.href}
                  className="group flex h-full flex-col border border-sand-200 bg-cream-50 p-7 hover:border-brown-300 transition-colors"
                >
                  <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-2">
                    {String(i + 1).padStart(2, '0')} · {g.en}
                  </p>
                  <h3 className="text-base font-medium text-stone-800 mb-3 tracking-wide group-hover:text-brown-500 transition-colors">
                    {g.label}
                  </h3>
                  <p className="text-sm text-stone-700 leading-loose mb-5">{g.desc}</p>
                  <span className="mt-auto text-xs tracking-widest text-brown-600">読む →</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ===== はじめての方へ ===== */}
      <section className="py-16 lg:py-20 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="First Visit" ja="ご来店の前に" />
          <div className="mt-8 grid sm:grid-cols-2 gap-4">
            <Link href="/first" className="group block border border-sand-200 bg-cream-50 p-6 hover:border-brown-300 transition-colors">
              <p className="text-sm font-medium text-stone-800 tracking-wide group-hover:text-brown-500">初めての方へ</p>
              <p className="mt-2 text-xs text-stone-700 leading-relaxed">予約のしかたから、当日の流れ、お支払いまで。</p>
            </Link>
            <Link href="/faq" className="group block border border-sand-200 bg-cream-50 p-6 hover:border-brown-300 transition-colors">
              <p className="text-sm font-medium text-stone-800 tracking-wide group-hover:text-brown-500">よくある質問</p>
              <p className="mt-2 text-xs text-stone-700 leading-relaxed">予約・服装・駐車場など、よくいただく質問への答え。</p>
            </Link>
          </div>
        </div>
      </section>

      {/* ===== このガイドについて ===== */}
      <section className="py-16 lg:py-20 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="About This Guide" ja="このガイドについて" />
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p>このガイドは、{SHOP_INFO.name}がまとめています。料金は、{verifiedLabel}に予約ページで確かめたものです。</p>
            <p>もみほぐし・ヘッドケア・足つぼは、リラクゼーションの時間です。医療の代わりになるものではありません。</p>
            <p className="border-l-2 border-brown-300 pl-4 text-stone-800">
              痛み・しびれ・発熱など体調に不安があるときは、医療機関にご相談ください。
            </p>
          </div>
        </div>
      </section>

      {/* ===== よくある質問 ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="FAQ" ja="ガイドについてのよくある質問" />
          <div className="mt-8 space-y-4">
            {faqs.map((f) => (
              <div key={f.q} className="border border-sand-200 bg-cream-50 p-6">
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
      <section className="py-12 lg:py-16 bg-cream-50">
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

      <BookingPanel cta="guide-bottom" />
    </>
  )
}
