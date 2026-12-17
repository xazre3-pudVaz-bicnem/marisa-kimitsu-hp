import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import Breadcrumb from '@/components/ui/Breadcrumb'
import SectionHeader from '@/components/ui/SectionHeader'
import ReserveButton from '@/components/ui/ReserveButton'
import CourseCards from '@/components/sections/CourseCards'
import BookingPanel from '@/components/sections/BookingPanel'
import JsonLd from '@/components/seo/JsonLd'
import { BMERIT_URL, PHONE, PHONE_TEL, SHOP_INFO } from '@/lib/constants'
import { coursesBy, courseById, yen, NOMINATION_FEE, MENU_VERIFIED_AT, type Course } from '@/data/menu'
import { serviceSchema, faqSchema } from '@/lib/schema'

/*
 * ヘッドケア（ドライヘッドスパ）。料金・時間はすべて data/menu.ts から読む（直書きしない）。
 * 目・眠り・髪・血の流れなどの結果は書かない（docs/content-rules.md）。何を・どの姿勢で・どこをほぐすかだけを書く
 */

const PATH = '/menu/head'
const heads = coursesBy('head')
const headsets = coursesBy('headset')
const h15 = courseById('head-15')
const h30 = courseById('head-30')
const headsetMin = Math.min(...headsets.map((c) => c.price))

/** 内訳（例：「もみほぐし45分＋ヘッドケア15分」）から、ある項目の分数を読む */
const partMinutes = (c: Course, label: string) => Number(c.breakdown?.match(new RegExp(`${label}[^＋+\\d]*(\\d+)分`))?.[1] ?? 0)
const headPart = partMinutes(headsets[0], 'ヘッドケア')
// ヘッドセットのヘッドケアの時間が、どのコースでも同じか（同じときだけ「どれも○分」と書く）
const headPartFixed = headPart > 0 && headsets.every((c) => partMinutes(c, 'ヘッドケア') === headPart)

const verifiedLabel = (() => {
  const [y, m, d] = MENU_VERIFIED_AT.split('-').map(Number)
  return `${y}年${m}月${d}日`
})()

const description = `髪を濡らさないドライヘッドスパ（ヘッドケア）。仰向けで頭皮・側頭部・首の付け根をほぐします。${h15.minutes}分${yen(h15.price)}・${h30.minutes}分${yen(h30.price)}、もみほぐしとのヘッドセット${yen(headsetMin)}〜。最終受付${SHOP_INFO.lastOrder}・当日予約可・無料駐車場。`

export const metadata: Metadata = {
  title: 'ヘッドケア（ドライヘッドスパ）の料金・コース｜MARISA 君津店',
  description,
  keywords: ['君津 ドライヘッドスパ', '君津 ヘッドスパ', '君津 ヘッドケア', 'ドライヘッドスパ 30分', 'ヘッドスパ もみほぐし セット', '君津 ヘッドスパ 夜'],
  openGraph: {
    siteName: SHOP_INFO.name,
    title: 'ヘッドケア（ドライヘッドスパ）の料金・コース｜MARISA 君津店',
    description,
    url: PATH,
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
    locale: 'ja_JP',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: PATH },
}

const FACTS = [
  { term: 'ほぐす部位', desc: '頭皮・側頭部・首の付け根。' },
  { term: '姿勢', desc: 'ベッドに仰向け。' },
  { term: '髪', desc: '濡らしません（ドライ）。終わったら、そのままお帰りいただけます。' },
  { term: '服装', desc: '着替えはお店にご用意しています。' },
  { term: '強さ', desc: 'はじめにご希望をうかがいます。施術の途中でも変えられます。' },
  {
    term: '時間',
    desc: `ヘッドケアだけなら${heads.map((c) => `${c.minutes}分`).join('・')}。${headPartFixed ? `ヘッドセットでは${headPart}分です。` : ''}`,
  },
]

/** ヘッドセットの使い分け（コースが増えたときは data/menu.ts のひとことの説明を出す） */
const HEADSET_USE: Record<string, string> = {
  'headset-60': '肩・首・背中のもみほぐしと、頭のケアを短めに。',
  'headset-90': '全身のもみほぐしと、頭のケアを。',
  'headset-120': '全身を時間をかけてほぐしてから、頭のケアへ。',
}

const TIME_GUIDE: { c: Course; label: string; use: string }[] = [
  { c: h15, label: `${h15.minutes}分`, use: '頭だけを、短い時間でほぐしたいときに。' },
  { c: h30, label: `${h30.minutes}分`, use: '頭皮・側頭部・首の付け根まで、時間をかけてほぐしたいときに。' },
  ...headsets.map((c) => ({
    c,
    label: `ヘッドセット ${c.minutes}分`,
    use: `${HEADSET_USE[c.id] ?? c.summary}（${c.breakdown}）`,
  })),
]

const STEPS = [
  { title: '受付', desc: 'ご予約のお名前をお伝えください。駐車場は無料です（店舗前・店舗裏）。' },
  { title: 'お着替え', desc: '着替えはお店にご用意しています。' },
  { title: 'ご希望の確認', desc: '強さの好みと、長めにほぐしてほしい所（頭のてっぺん・側頭部・首の付け根など）をうかがいます。' },
  { title: '施術', desc: 'ベッドに仰向けになり、頭皮・側頭部・首の付け根を手でほぐします。' },
  { title: 'お会計', desc: `髪は濡れていないので、そのままお会計へ。${SHOP_INFO.payment.join('・')}が使えます。` },
]

const linkClass = 'text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500'

const NOTES: { term: string; desc: ReactNode }[] = [
  {
    term: '強さの調整',
    desc: '頭は、人によって心地よい強さがちがいます。はじめにご希望をうかがい、途中でも変えられます。',
  },
  {
    term: '指名料',
    desc: (
      <>
        スタッフを指名する場合は、指名料{yen(NOMINATION_FEE)}がかかります。
        <Link href="/staff" className={`ml-1 ${linkClass}`}>
          スタッフ紹介
        </Link>
      </>
    ),
  },
  {
    term: 'ペアでのご予約',
    desc: (
      <>
        ベッドは{SHOP_INFO.beds}台です。お二人以上で同じ時間に受けたいときは、あらかじめお電話（
        <a href={PHONE_TEL} className={linkClass}>
          {PHONE}
        </a>
        ）でご確認ください。
      </>
    ),
  },
  { term: '受けられない場合', desc: '妊娠中の方・おけがのある方・咳やくしゃみが続いている方は、お断りする場合があります。' },
  { term: '体調について', desc: '痛み・しびれ・発熱など体調に不安があるときは、施術を控えて医療機関にご相談ください。' },
]

// このページだけの質問（FAQPage は、ページに見えている質問と同じ文だけ）
const faqs = [
  {
    q: 'ドライヘッドスパとヘッドケアは、同じものですか？',
    a: '同じメニューです。髪を濡らさずに頭をほぐすメニューを、MARISAでは「ヘッドケア」と呼んでいます。',
  },
  {
    q: '髪は濡れますか？ 終わったあと、そのまま出かけられますか？',
    a: '髪は濡らしません。ドライのヘッドケアなので、終わったらそのままお帰りいただけます。',
  },
  {
    q: `${h15.minutes}分と${h30.minutes}分は、何がちがいますか？`,
    a: `${h15.minutes}分は、頭を短い時間でほぐすコースです。${h30.minutes}分は、頭皮・側頭部・首の付け根まで、時間をかけてほぐします。`,
  },
  {
    q: '肩や背中も、いっしょにほぐしてもらえますか？',
    a: `もみほぐしとヘッドケアを組み合わせた「ヘッドセット」があります。時間は${headsets
      .map((c) => `${c.minutes}分`)
      .join('・')}です。${headPartFixed ? `ヘッドケアは、どれも${headPart}分です。` : ''}料金は${headsets
      .map((c) => `${c.minutes}分${yen(c.price)}`)
      .join('・')}（税込）です。`,
  },
]

const RELATED = [
  {
    title: 'ほかのメニュー',
    links: [
      { label: 'セットコース（ヘッドセット・足つぼセット）', href: '/menu/set' },
      { label: 'もみほぐし（ボディケア）', href: '/menu/body-care' },
      { label: '足つぼ・リフレクソロジー', href: '/menu/foot' },
      { label: 'メニュー・料金の一覧', href: '/menu' },
    ],
  },
  {
    title: 'ガイド',
    links: [
      { label: 'ドライヘッドスパ（ヘッドケア）とは', href: '/guide/head-care' },
      { label: 'コースの選び方', href: '/guide/course-selection' },
      { label: '初めての方へ', href: '/first' },
    ],
  },
  {
    title: '部位・場面から選ぶ',
    links: [
      { label: '目元・頭まわり', href: '/symptom/eye-fatigue' },
      { label: 'デスクワークのあと', href: '/symptom/desk-work' },
      { label: '仕事帰りに', href: '/scene/after-work' },
      { label: `夜遅くに（最終受付${SHOP_INFO.lastOrder}）`, href: '/scene/night' },
    ],
  },
]

export default function HeadPage() {
  return (
    <>
      <JsonLd
        data={[
          serviceSchema({
            name: 'ヘッドケア（ドライヘッドスパ）',
            path: PATH,
            description: `髪を濡らさないドライのヘッドケア（ドライヘッドスパ）。仰向けで、頭皮・側頭部・首の付け根を手でほぐします。${heads
              .map((c) => `${c.minutes}分`)
              .join('・')}。`,
            courses: heads,
            serviceType: 'ドライヘッドスパ',
          }),
          faqSchema(faqs),
        ]}
      />

      {/* ===== Hero ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16" data-cta="head-hero">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: 'メニュー・料金', href: '/menu' }, { label: 'ヘッドケア（ドライヘッドスパ）' }]} />
          <div className="mt-4 max-w-2xl">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">Head Care / Dry Head Spa</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800">ヘッドケア（ドライヘッドスパ）</h1>
            <p className="mt-5 text-stone-700 text-sm leading-loose">
              髪を濡らさずに、頭をほぐすメニューです。
              仰向けで、頭皮・側頭部・首の付け根を手でほぐします。
              終わったら、そのままお帰りいただけます。
            </p>
            <dl className="mt-5 space-y-1 text-sm text-stone-800">
              <div className="flex flex-wrap items-baseline gap-x-3">
                <dt>ヘッドケア</dt>
                <dd>
                  {heads.map((c, i) => (
                    <span key={c.id}>
                      {i > 0 && <span className="mx-2 text-stone-600">／</span>}
                      {c.minutes}分 <span className="font-en text-xl text-brown-600">{yen(c.price)}</span>
                    </span>
                  ))}
                </dd>
              </div>
              <div className="flex flex-wrap items-baseline gap-x-3">
                <dt>もみほぐしとのヘッドセット</dt>
                <dd>
                  <span className="font-en text-xl text-brown-600">{yen(headsetMin)}</span>〜
                </dd>
              </div>
            </dl>
            <p className="mt-2 text-xs text-stone-600 leading-relaxed">
              料金は税込。営業 {SHOP_INFO.hours}。当日のご予約も受け付けています。{SHOP_INFO.parking}。
            </p>
            <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-4">
              <ReserveButton href={BMERIT_URL} label="空き状況を見る・予約する" cta="head-hero" />
              <a href={PHONE_TEL} className={`self-start sm:self-auto text-sm ${linkClass}`}>
                電話する（{PHONE}）
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* ===== Photos ===== */}
      <div className="bg-stone-900">
        <div className="max-w-7xl mx-auto grid grid-cols-2 gap-0.5">
          <div className="relative aspect-[4/3] lg:aspect-[16/9] overflow-hidden">
            <Image
              src="/LINE_ALBUM_もみほぐしMARISA_260615_25.jpg"
              alt="タオルをかけて仰向けになったお客様の頭を、両手で包むようにほぐしている様子"
              fill
              className="object-cover"
              sizes="(max-width: 1280px) 50vw, 640px"
            />
          </div>
          <div className="relative aspect-[4/3] lg:aspect-[16/9] overflow-hidden">
            <Image
              src="/LINE_ALBUM_もみほぐしMARISA_260615_16.jpg"
              alt="ベッドに仰向けになったお客様の首の後ろに、スタッフが手を添えている様子"
              fill
              className="object-cover"
              sizes="(max-width: 1280px) 50vw, 640px"
            />
          </div>
        </div>
      </div>

      {/* ===== About ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="About" ja="ヘッドケアで、おこなうこと" />
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p>ドライヘッドスパは、髪を濡らさずに頭をほぐすメニューです。MARISA 君津店では「ヘッドケア」と呼んでいます。</p>
            <p>ベッドに仰向けになり、頭皮・側頭部（耳の上のあたり）・首の付け根を、手でほぐします。</p>
            <p>髪を濡らさないので、終わったあとに髪を乾かす時間はいりません。</p>
            <p>仕事帰りにも、このあと出かける日にも、寄りやすいメニューです。</p>
            <p>
              ヘッドケアだけでも、
              <Link href="/menu/body-care" className={linkClass}>
                もみほぐし
              </Link>
              と組み合わせた「ヘッドセット」でも受けられます。
            </p>
          </div>
          <dl className="mt-10 grid sm:grid-cols-2 gap-px bg-sand-200 border border-sand-200">
            {FACTS.map((f) => (
              <div key={f.term} className="bg-cream-50 p-5">
                <dt className="text-xs tracking-widest text-brown-600 mb-1">{f.term}</dt>
                <dd className="text-sm text-stone-700 leading-relaxed">{f.desc}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ===== Courses ===== */}
      <section className="py-16 lg:py-24 bg-sand-100" id="courses">
        <div className="max-w-6xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="Courses"
            ja="料金・コース"
            lead="料金はすべて税込です。予約の画面でコースを選ぶと、空き状況を確かめられます。"
          />
          <h3 className="mt-10 text-base font-medium text-stone-800 tracking-wide">ヘッドケア（単体）</h3>
          <div className="mt-4 max-w-4xl">
            <CourseCards ids={heads.map((c) => c.id)} cta="head-courses" columns={2} showDetailLink={false} />
          </div>
          <h3 className="mt-12 text-base font-medium text-stone-800 tracking-wide">ヘッドセット（もみほぐし＋ヘッドケア）</h3>
          <p className="mt-2 text-sm text-stone-700 leading-relaxed">
            もみほぐしに、ヘッドケア{headPartFixed ? `${headPart}分` : ''}を組み合わせたコースです。
          </p>
          <div className="mt-4">
            <CourseCards ids={headsets.map((c) => c.id)} cta="head-headset-courses" columns={3} />
          </div>
          <p className="mt-6 text-xs text-stone-600 leading-relaxed">
            料金は{verifiedLabel}に、公式WEB予約とホットペッパービューティーの掲載で確かめたものです。
            スタッフを指名する場合は、指名料{yen(NOMINATION_FEE)}がかかります。
          </p>
        </div>
      </section>

      {/* ===== 時間の選び方 ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="How to Choose"
            ja="時間の選び方"
            lead="頭だけなら単体のヘッドケア。肩や背中もほぐしたい日は、ヘッドセットを。"
          />
          <table className="mt-8 w-full text-sm border-t border-sand-200">
            <caption className="sr-only">ヘッドケアとヘッドセットの選び方と料金</caption>
            <tbody>
              {TIME_GUIDE.map(({ c, label, use }) => (
                <tr key={c.id} className="border-b border-sand-200">
                  <th scope="row" className="py-4 pr-4 text-left align-top w-28 sm:w-40">
                    <span className="block font-medium text-stone-800">{label}</span>
                    <span className="block mt-1 text-xs font-normal text-stone-600">予約の枠 約{c.slotMinutes}分</span>
                  </th>
                  <td className="py-4 pr-4 text-stone-700 align-top leading-relaxed">{use}</td>
                  <td className="py-4 text-right font-en text-base text-brown-600 whitespace-nowrap align-top">{yen(c.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-8 text-sm text-stone-700 leading-loose">
            ヘッドセットのくわしい内訳と、足つぼセットとのくらべ方は、
            <Link href="/menu/set" className={linkClass}>
              セットコース
            </Link>
            のページにまとめています。
          </p>
        </div>
      </section>

      {/* ===== 施術の流れ ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Flow" ja="施術の流れ" lead={`受付からお会計まで、${STEPS.length}つのステップです。`} />
          <ol className="mt-10 space-y-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex items-start gap-5 border border-sand-200 bg-cream-50 p-5">
                <span className="font-en text-2xl text-brown-500 font-light shrink-0" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="text-sm font-medium text-stone-800 mb-1 tracking-wide">{s.title}</h3>
                  <p className="text-sm text-stone-700 leading-relaxed">{s.desc}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-sm">
            <Link href="/access" className={linkClass}>
              道順・駐車場の案内
            </Link>
          </p>
        </div>
      </section>

      {/* ===== ご予約の前に ===== */}
      <section className="py-16 lg:py-24 bg-cream-50" data-cta="head-notes">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Before You Book" ja="ご予約の前に" />
          <dl className="mt-8 divide-y divide-sand-200 border-y border-sand-200">
            {NOTES.map((n) => (
              <div key={n.term} className="py-4 grid sm:grid-cols-[9rem_1fr] gap-1 sm:gap-6">
                <dt className="text-sm font-medium text-stone-800">{n.term}</dt>
                <dd className="text-sm text-stone-700 leading-relaxed">{n.desc}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="py-16 lg:py-24 bg-cream-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="FAQ" ja="ヘッドケアのよくある質問" />
          <div className="mt-10 space-y-5">
            {faqs.map((f) => (
              <div key={f.q} className="border border-sand-200 bg-cream-50 p-6">
                <h3 className="text-sm font-medium text-stone-800 mb-3 tracking-wide leading-relaxed">
                  <span className="font-en text-brown-500 mr-2" aria-hidden="true">
                    Q.
                  </span>
                  {f.q}
                </h3>
                <p className="text-sm text-stone-700 leading-loose pl-5">{f.a}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm">
            <Link href="/faq" className={linkClass}>
              よくある質問をすべて見る
            </Link>
          </p>
        </div>
      </section>

      {/* ===== 関連するページ ===== */}
      <section className="py-16 lg:py-20 bg-cream-50">
        <div className="max-w-5xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Related" ja="あわせて見たいページ" />
          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {RELATED.map((g) => (
              <div key={g.title}>
                <h3 className="text-sm font-medium text-stone-800 tracking-wide mb-3">{g.title}</h3>
                <ul className="space-y-2.5">
                  {g.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className={`text-sm ${linkClass}`}>
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <BookingPanel cta="head-bottom" />
    </>
  )
}
