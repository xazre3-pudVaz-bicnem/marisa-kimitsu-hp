import type { Metadata } from 'next'
import Link from 'next/link'
import Breadcrumb from '@/components/ui/Breadcrumb'
import SectionHeader from '@/components/ui/SectionHeader'
import CourseCards from '@/components/sections/CourseCards'
import BookingPanel from '@/components/sections/BookingPanel'
import JsonLd from '@/components/seo/JsonLd'
import { faqSchema } from '@/lib/schema'
import { PHONE, SHOP_INFO } from '@/lib/constants'
import { CATEGORY_LABELS, MENU_VERIFIED_AT, courseById, coursesBy, yen } from '@/data/menu'

/*
 * コースの選び方（2026-12-16 に作り直し）。料金・内訳・予約の枠はすべて data/menu.ts から出す（表も同じ）。
 * 「はじめての方には70分が選びやすい長さ」はすすめ方であって、数字（人気・割合）ではない。
 * 部位からのリンクは /symptom の各ページへ。リンクの文は症状の名前にせず、部位・場面で書く
 */

const PATH = '/guide/course-selection'
const TITLE = 'コースの選び方｜MARISA 君津店'
const B45 = courseById('body-45')
const B120 = courseById('body-120')
const DESCRIPTION = `もみほぐし45分${yen(B45.price)}〜120分${yen(B120.price)}、ヘッドセット・足つぼセット、ヘッドケアや足つぼの単体まで。時間・ほぐしたい部位・セットで選ぶ考え方と、料金と予約の枠を並べた比較表です。`

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ['もみほぐし コース 選び方', 'もみほぐし 何分', 'もみほぐし 70分', 'ヘッドセット 足つぼセット 違い', 'もみほぐし 料金'],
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

const TOC = [
  { id: 'time', label: 'もみほぐしの時間で選ぶ' },
  { id: 'area', label: 'ほぐしたい部位で選ぶ' },
  { id: 'set', label: 'セットで選ぶ' },
  { id: 'single', label: 'ヘッドケア・足つぼを単体で選ぶ' },
  { id: 'table', label: '全コースの比較表' },
  { id: 'faq', label: 'よくある質問' },
]

const AREA_LINKS = [
  { href: '/symptom/stiff-shoulder', label: '肩・首まわり' },
  { href: '/symptom/lower-back', label: '腰・背中まわり' },
  { href: '/symptom/eye-fatigue', label: '目元・頭まわり' },
  { href: '/symptom/leg-fatigue', label: '脚・足裏' },
  { href: '/symptom/fatigue', label: '全身をほぐしたい日' },
  { href: '/symptom/desk-work', label: 'デスクワークのあと' },
  { href: '/symptom/commute-fatigue', label: '運転・車通勤のあと' },
  { href: '/symptom/sports', label: '運動のあと' },
]

const TABLE_GROUPS = (['body', 'headset', 'footset', 'head', 'foot'] as const).map((cat) => ({
  cat,
  label: CATEGORY_LABELS[cat],
  courses: coursesBy(cat),
}))

const B70 = courseById('body-70')
const B100 = courseById('body-100')
const H15 = courseById('head-15')
const F30 = courseById('foot-30')

// よくある質問は、ほかのページ（/menu・/menu/set・/faq）の質問と重ねない。
// 「予約の枠」「10分サービス」「セットの違い」は本文と表で説明している
const faqs = [
  {
    q: '70分と100分で迷ったら、どちらを選べばいいですか？',
    a: `${B70.minutes}分は${B70.breakdown}、${B100.minutes}分は${B100.breakdown}で、違いは全身をほぐす時間です。ひととおりほぐしたい日は${B70.minutes}分、時間をかけてほぐしたい日は${B100.minutes}分が選びやすい長さです。`,
  },
  {
    q: '時間があまりとれない日は、どのコースを選べばいいですか？',
    a: `短めのコースは、もみほぐしなら${B45.minutes}分（首・肩・背中・腰が中心）です。頭まわりだけならヘッドケア${H15.minutes}分、足だけなら足つぼ${F30.minutes}分もあります。予約の枠はコースの時間より長めなので、比較表の「予約の枠」の列もご覧ください。`,
  },
  {
    q: 'コースを決められないときは、相談できますか？',
    a: `はい。ご予約の前なら、お電話（${PHONE}）でご相談ください。ご来店のあとも、始める前に、ほぐしたい部位や強さの好みをお伝えいただけます。`,
  },
]

const related = [
  { href: '/menu', label: 'メニュー・料金', note: 'すべてのコースと料金' },
  { href: '/menu/body-care', label: 'もみほぐしのメニュー', note: '45分から120分まで' },
  { href: '/menu/set', label: 'セットコース', note: 'ヘッドセット・足つぼセット' },
  { href: '/guide/what-is-momihogushi', label: 'もみほぐしとは', note: 'はじめての方に、まず読んでほしいこと' },
  { href: '/guide/frequency', label: '通う間隔の考え方', note: '予定とご予算に合わせた通い方' },
  { href: '/first', label: '初めての方へ', note: '予約から帰るまでの流れ' },
]

export default function GuideCourseSelectionPage() {
  return (
    <>
      <JsonLd data={faqSchema(faqs)} />

      {/* ===== ページの見出し ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: 'ガイド', href: '/guide' }, { label: 'コースの選び方' }]} />
          <div className="mt-4">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">Guide</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800 leading-snug">コースの選び方</h1>
            <p className="mt-4 text-stone-700 text-sm leading-loose max-w-2xl">
              当店のコースは、もみほぐしの時間・ほぐしたい部位・セットの3つから選べます。迷ったときの考え方と、全コースの料金・予約の枠を表にまとめました。
            </p>
            <nav aria-label="目次" className="mt-8 bg-cream-50 border border-sand-200 p-5 max-w-xl">
              <p className="text-xs tracking-widest text-stone-600 mb-3">目次</p>
              <ol className="space-y-2 text-xs text-stone-700">
                {TOC.map((t, i) => (
                  <li key={t.id}>
                    <a href={`#${t.id}`} className="hover:text-brown-500 transition-colors">
                      {i + 1}. {t.label}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
        </div>
      </div>

      {/* ===== 1. 時間で選ぶ ===== */}
      <section id="time" className="py-16 lg:py-24 bg-cream-50 scroll-mt-24">
        <div className="max-w-5xl mx-auto px-5 lg:px-8">
          <SectionHeader en="By Time" ja="もみほぐしの時間で選ぶ" lead="もみほぐしは、45分・70分・100分・120分の4つです。" />
          <div className="mt-8 max-w-3xl space-y-4 text-sm text-stone-700 leading-loose">
            <p className="border-l-2 border-brown-300 pl-4 text-stone-800">
              はじめての方には、70分（60分＋10分サービス）が選びやすい長さです。全身をひととおりほぐしたうえで、お好きな部位に10分を足せます。
            </p>
            <p>仕事の合間や遅い時間なら、首・肩・背中・腰を中心にほぐす45分があります。</p>
            <p>時間に余裕のある日は、100分（90分＋10分サービス）や120分で、全身を時間をかけてほぐせます。</p>
            <p>予約の枠は、お着替えやご相談の時間を含む目安です。コースの時間より長めに見込んでください。</p>
          </div>
          <div className="mt-10">
            <CourseCards ids={['body-45', 'body-70', 'body-100', 'body-120']} cta="guide-course-body" columns={2} />
          </div>
        </div>
      </section>

      {/* ===== 2. 部位で選ぶ ===== */}
      <section id="area" className="py-16 lg:py-24 bg-sand-100 scroll-mt-24">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="By Area" ja="ほぐしたい部位で選ぶ" />
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p>どのコースでも、その日ほぐしてほしい部位をお伝えいただけます。</p>
            <p>肩・首・背中に加えて頭まわりも、という日はヘッドセット。足裏も、という日は足つぼセットです。</p>
            <p>部位や場面ごとのご案内は、次のページにまとめています。</p>
          </div>
          <ul className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            {AREA_LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="flex h-full items-center justify-center text-center border border-sand-300 bg-cream-50 px-3 py-3 text-stone-700 hover:border-brown-300 hover:text-brown-500 transition-colors"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs">
            <Link href="/symptom" className="text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500">
              部位・場面の一覧を見る →
            </Link>
          </p>
        </div>
      </section>

      {/* ===== 3. セットで選ぶ ===== */}
      <section id="set" className="py-16 lg:py-24 bg-cream-50 scroll-mt-24">
        <div className="max-w-5xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Set Courses" ja="セットで選ぶ" lead="もみほぐしに、ヘッドケアか足つぼを組み合わせたコースです。" />
          <div className="mt-8 max-w-3xl space-y-4 text-sm text-stone-700 leading-loose">
            <p>ヘッドセットは、もみほぐしにヘッドケア（ドライヘッドスパ）を15分組み合わせます。</p>
            <p>足つぼセットは、もみほぐしに足つぼを30分組み合わせます。</p>
            <p>60分のセットは、もみほぐしが肩・首・背中など上半身中心です。90分からは、全身のもみほぐしに組み合わせます。</p>
          </div>
          <div className="mt-10">
            <CourseCards ids={['headset-90', 'footset-90']} cta="guide-course-set" columns={2} />
          </div>
          <p className="mt-6 text-sm text-stone-700">
            ほかの長さは、下の比較表と
            <Link href="/menu/set" className="text-brown-600 underline underline-offset-2">
              セットコースのページ
            </Link>
            でご覧いただけます。
          </p>
        </div>
      </section>

      {/* ===== 4. 単体で選ぶ ===== */}
      <section id="single" className="py-16 lg:py-20 bg-sand-100 scroll-mt-24">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Single" ja="ヘッドケア・足つぼを単体で選ぶ" />
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p>
              頭まわりだけなら、ヘッドケア15分・30分があります。髪を濡らさないドライのケアです（
              <Link href="/guide/head-care" className="text-brown-600 underline underline-offset-2">
                ヘッドケアとは
              </Link>
              ）。
            </p>
            <p>
              足だけなら、足つぼ30分・60分があります。60分は、足裏からふくらはぎまでほぐします（
              <Link href="/guide/foot-reflexology" className="text-brown-600 underline underline-offset-2">
                足つぼとは
              </Link>
              ）。
            </p>
            <p>
              もみほぐしと鍼を組み合わせるコースもあります。ご予約は公式WEB予約とお電話だけです（
              <Link href="/menu/acupuncture" className="text-brown-600 underline underline-offset-2">
                鍼灸メニュー
              </Link>
              ）。
            </p>
          </div>
        </div>
      </section>

      {/* ===== 5. 比較表 ===== */}
      <section id="table" className="py-16 lg:py-24 bg-cream-50 scroll-mt-24">
        <div className="max-w-4xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="Compare"
            ja="全コースの比較表"
            lead={`料金は税込です。予約の枠は、お着替えやご相談の時間を含む目安です（${verifiedLabel}に予約ページで確認）。`}
          />
          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[600px] text-sm border-collapse">
              <caption className="sr-only">もみほぐし・セット・単体のコースの内訳・予約の枠・料金</caption>
              <thead>
                <tr className="bg-stone-800 text-cream-50 text-xs">
                  <th scope="col" className="p-3 text-left font-medium tracking-wide">コース</th>
                  <th scope="col" className="p-3 text-left font-medium tracking-wide">内訳</th>
                  <th scope="col" className="p-3 text-right font-medium tracking-wide">予約の枠</th>
                  <th scope="col" className="p-3 text-right font-medium tracking-wide">料金</th>
                </tr>
              </thead>
              {TABLE_GROUPS.map((g) => (
                <tbody key={g.cat}>
                  <tr className="bg-sand-100">
                    <th scope="rowgroup" colSpan={4} className="p-3 text-left text-xs font-medium tracking-wide text-stone-800">
                      {g.label}
                    </th>
                  </tr>
                  {g.courses.map((c) => (
                    <tr key={c.id} className="border-b border-sand-200">
                      <th scope="row" className="p-3 text-left font-normal text-stone-800">
                        {c.name}
                        {c.perk && <span className="text-brown-600">※</span>}
                      </th>
                      <td className="p-3 text-xs text-stone-700">{c.breakdown ?? '—'}</td>
                      <td className="p-3 text-right text-stone-700 whitespace-nowrap">約{c.slotMinutes}分</td>
                      <td className="p-3 text-right text-brown-600 whitespace-nowrap">{yen(c.price)}</td>
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>
          <p className="mt-3 text-xs text-stone-600 leading-relaxed">※{B70.condition}</p>
          <p className="mt-6 text-sm text-stone-700">
            鍼灸・美容鍼を含む全メニューは、
            <Link href="/menu" className="text-brown-600 underline underline-offset-2">
              メニュー・料金
            </Link>
            のページにあります。
          </p>
        </div>
      </section>

      {/* ===== 6. よくある質問 ===== */}
      <section id="faq" className="py-16 lg:py-24 bg-sand-100 scroll-mt-24">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="FAQ" ja="コース選びのよくある質問" />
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

      <BookingPanel cta="guide-course-bottom" />
    </>
  )
}
