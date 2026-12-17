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
 * 足つぼ・リフレクソロジー。料金・時間はすべて data/menu.ts から読む（直書きしない）。
 * 足裏の場所と体の器官を結びつける説明・体の中の変化の話は書かない（docs/content-rules.md）。どこを・どの姿勢で・どんな強さでほぐすかだけ
 */

const PATH = '/menu/foot'
const foots = coursesBy('foot')
const footsets = coursesBy('footset')
const f30 = courseById('foot-30')
const f60 = courseById('foot-60')
const footsetMin = Math.min(...footsets.map((c) => c.price))

/** 内訳（例：「もみほぐし30分＋足つぼ30分」）から、ある項目の分数を読む */
const partMinutes = (c: Course, label: string) => Number(c.breakdown?.match(new RegExp(`${label}[^＋+\\d]*(\\d+)分`))?.[1] ?? 0)
const footPart = partMinutes(footsets[0], '足つぼ')
// 足つぼセットの足つぼの時間が、どのコースでも同じか（同じときだけ「どれも○分」と書く）
const footPartFixed = footPart > 0 && footsets.every((c) => partMinutes(c, '足つぼ') === footPart)

const verifiedLabel = (() => {
  const [y, m, d] = MENU_VERIFIED_AT.split('-').map(Number)
  return `${y}年${m}月${d}日`
})()

const description = `足裏を中心に手でほぐす足つぼ・リフレクソロジー。${f30.minutes}分${yen(f30.price)}・${f60.minutes}分${yen(f60.price)}（ふくらはぎまで）。もみほぐしとの足つぼセット${yen(footsetMin)}〜。強さは調整できます。最終受付${SHOP_INFO.lastOrder}・当日予約可・無料駐車場。`

export const metadata: Metadata = {
  title: '足つぼ・リフレクソロジーの料金・コース｜MARISA 君津店',
  description,
  keywords: ['君津 足つぼ', '君津 リフレクソロジー', '君津 足裏', '足つぼ 30分', '足つぼ もみほぐし セット', '君津 足つぼ 夜'],
  openGraph: {
    siteName: SHOP_INFO.name,
    title: '足つぼ・リフレクソロジーの料金・コース｜MARISA 君津店',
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
  { term: 'ほぐす部位', desc: `足裏（${f30.minutes}分）。足裏からふくらはぎまで（${f60.minutes}分）。` },
  { term: '姿勢', desc: 'リクライニングチェアまたはベッドで。' },
  { term: '服装', desc: '着替えはお店にご用意しています。' },
  { term: '強さ', desc: '痛すぎるときは遠慮なくお伝えください。その場で調整します。' },
]

/** 足つぼセットの使い分け（コースが増えたときは data/menu.ts のひとことの説明を出す） */
const FOOTSET_USE: Record<string, string> = {
  'footset-60': '上半身のもみほぐしと、足つぼを半分ずつ。',
  'footset-90': '全身のもみほぐしに、足つぼを。立ち仕事のあと・よく歩いた日に。',
  'footset-120': '全身を時間をかけてほぐし、足つぼまで。',
}

const TIME_GUIDE: { c: Course; label: string; use: string }[] = [
  { c: f30, label: `${f30.minutes}分`, use: '足裏を中心に、短めに。足だけをほぐしたいときに。' },
  { c: f60, label: `${f60.minutes}分`, use: '足裏からふくらはぎまで、時間をかけてほぐします。' },
  ...footsets.map((c) => ({
    c,
    label: `足つぼセット ${c.minutes}分`,
    use: `${FOOTSET_USE[c.id] ?? c.summary}（${c.breakdown}）`,
  })),
]

const STEPS = [
  { title: '受付', desc: 'ご予約のお名前をお伝えください。駐車場は無料です（店舗前・店舗裏）。' },
  { title: 'お着替え', desc: '着替えはお店にご用意しています。' },
  {
    title: 'ご希望の確認',
    desc: '強さの好みと、ほぐしてほしい所（足裏・ふくらはぎ）をうかがいます。足つぼがはじめての方は、お伝えください。',
  },
  {
    title: '施術',
    desc: `リクライニングチェアまたはベッドで、足裏を中心にほぐします。${f60.minutes}分のコースは、ふくらはぎまでほぐします。`,
  },
  { title: 'お会計', desc: `お着替えのあと、お会計です。${SHOP_INFO.payment.join('・')}が使えます。` },
]

const linkClass = 'text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500'

const NOTES: { term: string; desc: ReactNode }[] = [
  {
    term: '強さの調整',
    desc: '足つぼは、場所によって刺激を強く感じることがあります。痛すぎるときは、がまんせずにお声がけください。強さを変えます。',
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
    q: '足つぼは痛いですか？',
    a: '場所によっては、刺激を強く感じることがあります。強さはその場で変えられます。痛すぎるときは、遠慮なくお伝えください。',
  },
  {
    q: `${f30.minutes}分と${f60.minutes}分は、何がちがいますか？`,
    a: `${f30.minutes}分は、足裏を中心にほぐします。${f60.minutes}分は、足裏からふくらはぎまで、時間をかけてほぐします。`,
  },
  {
    q: '足つぼは、どんな姿勢で受けますか？',
    a: 'リクライニングチェアまたはベッドで、くつろいだ姿勢のまま受けていただけます。着替えはお店にご用意しています。',
  },
  {
    q: '足つぼと、もみほぐしを組み合わせられますか？',
    a: `もみほぐしと足つぼを組み合わせた「足つぼセット」があります。時間は${footsets
      .map((c) => `${c.minutes}分`)
      .join('・')}です。${footPartFixed ? `足つぼは、どれも${footPart}分です。` : ''}料金は${footsets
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
      { label: 'ヘッドケア（ドライヘッドスパ）', href: '/menu/head' },
      { label: 'メニュー・料金の一覧', href: '/menu' },
    ],
  },
  {
    title: 'ガイド',
    links: [
      { label: '足つぼ・リフレクソロジーとは', href: '/guide/foot-reflexology' },
      { label: 'コースの選び方', href: '/guide/course-selection' },
      { label: '初めての方へ', href: '/first' },
    ],
  },
  {
    title: '部位・場面から選ぶ',
    links: [
      { label: '脚・足裏', href: '/symptom/leg-fatigue' },
      { label: '運動・スポーツのあと', href: '/symptom/sports' },
      { label: '全身をほぐしたい日', href: '/symptom/fatigue' },
      { label: '仕事帰りに', href: '/scene/after-work' },
    ],
  },
]

export default function FootPage() {
  return (
    <>
      <JsonLd
        data={[
          serviceSchema({
            name: '足つぼ・リフレクソロジー',
            path: PATH,
            description: `足裏を中心に手でほぐす足つぼ（リフレクソロジー）。${f30.minutes}分は足裏が中心、${f60.minutes}分はふくらはぎまでほぐします。`,
            courses: foots,
            serviceType: 'リフレクソロジー',
          }),
          faqSchema(faqs),
        ]}
      />

      {/* ===== Hero ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16" data-cta="foot-hero">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: 'メニュー・料金', href: '/menu' }, { label: '足つぼ・リフレクソロジー' }]} />
          <div className="mt-4 max-w-2xl">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">Foot Reflexology</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800">足つぼ・リフレクソロジー</h1>
            <p className="mt-5 text-stone-700 text-sm leading-loose">
              足裏を中心に、手でほぐすメニューです。
              {f60.minutes}分のコースでは、ふくらはぎまでほぐします。
              強さはその場で調整するので、痛すぎるときは遠慮なくお伝えください。
            </p>
            <dl className="mt-5 space-y-1 text-sm text-stone-800">
              <div className="flex flex-wrap items-baseline gap-x-3">
                <dt>足つぼ</dt>
                <dd>
                  {foots.map((c, i) => (
                    <span key={c.id}>
                      {i > 0 && <span className="mx-2 text-stone-600">／</span>}
                      {c.minutes}分 <span className="font-en text-xl text-brown-600">{yen(c.price)}</span>
                    </span>
                  ))}
                </dd>
              </div>
              <div className="flex flex-wrap items-baseline gap-x-3">
                <dt>もみほぐしとの足つぼセット</dt>
                <dd>
                  <span className="font-en text-xl text-brown-600">{yen(footsetMin)}</span>〜
                </dd>
              </div>
            </dl>
            <p className="mt-2 text-xs text-stone-600 leading-relaxed">
              料金は税込。営業 {SHOP_INFO.hours}。当日のご予約も受け付けています。{SHOP_INFO.parking}。
            </p>
            <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-4">
              <ReserveButton href={BMERIT_URL} label="空き状況を見る・予約する" cta="foot-hero" />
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
              src="/LINE_ALBUM_もみほぐしMARISA_260615_34.jpg"
              alt="白いリクライニングチェアとオットマン"
              fill
              className="object-cover"
              sizes="(max-width: 1280px) 50vw, 640px"
            />
          </div>
          <div className="relative aspect-[4/3] lg:aspect-[16/9] overflow-hidden">
            <Image
              src="/LINE_ALBUM_もみほぐしMARISA_260615_36.jpg"
              alt="白い施術ベッドと枕"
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
          <SectionHeader en="About" ja="足つぼで、おこなうこと" />
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p>MARISA 君津店の足つぼ（リフレクソロジー）は、足裏を中心に手でほぐすメニューです。</p>
            <p>
              {f30.minutes}分は足裏が中心。{f60.minutes}分は、足裏からふくらはぎまで時間をかけてほぐします。
            </p>
            <p>リクライニングチェアまたはベッドで、くつろいだ姿勢のまま受けていただけます。</p>
            <p>
              肩や背中もほぐしたい日は、
              <Link href="/menu/body-care" className={linkClass}>
                もみほぐし
              </Link>
              と組み合わせた「足つぼセット」もあります。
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
          <h3 className="mt-10 text-base font-medium text-stone-800 tracking-wide">足つぼ（単体）</h3>
          <div className="mt-4 max-w-4xl">
            <CourseCards ids={foots.map((c) => c.id)} cta="foot-courses" columns={2} showDetailLink={false} />
          </div>
          <h3 className="mt-12 text-base font-medium text-stone-800 tracking-wide">足つぼセット（もみほぐし＋足つぼ）</h3>
          <p className="mt-2 text-sm text-stone-700 leading-relaxed">もみほぐしに、足つぼ{footPartFixed ? `${footPart}分` : ''}を組み合わせたコースです。</p>
          <div className="mt-4">
            <CourseCards ids={footsets.map((c) => c.id)} cta="foot-footset-courses" columns={3} />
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
            lead="足だけなら単体の足つぼ。肩や背中もほぐしたい日は、足つぼセットを。"
          />
          <table className="mt-8 w-full text-sm border-t border-sand-200">
            <caption className="sr-only">足つぼと足つぼセットの選び方と料金</caption>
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
            足つぼセットとヘッドセットのくらべ方は、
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
      <section className="py-16 lg:py-24 bg-cream-50" data-cta="foot-notes">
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
          <SectionHeader en="FAQ" ja="足つぼのよくある質問" />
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

      <BookingPanel cta="foot-bottom" />
    </>
  )
}
