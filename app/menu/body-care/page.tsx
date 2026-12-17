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
import { BMERIT_URL, HPB_COUPON_URL, PHONE, PHONE_TEL, SHOP_INFO } from '@/lib/constants'
import { coursesBy, courseById, yen, NOMINATION_FEE, MENU_VERIFIED_AT, type Course } from '@/data/menu'
import { serviceSchema, faqSchema } from '@/lib/schema'

/*
 * もみほぐし（ボディケア）。料金・時間・条件はすべて data/menu.ts から読む（直書きしない）。
 * 文の決まりは docs/content-rules.md（マッサージ・症状の名前・効果の言葉を使わない）
 */

const PATH = '/menu/body-care'
const courses = coursesBy('body')
const c45 = courseById('body-45')
const c70 = courseById('body-70')
const c100 = courseById('body-100')
const c120 = courseById('body-120')
const minPrice = Math.min(...courses.map((c) => c.price))
const maxPrice = Math.max(...courses.map((c) => c.price))
const slotMin = Math.min(...courses.map((c) => c.slotMinutes))
const slotMax = Math.max(...courses.map((c) => c.slotMinutes))

/** 内訳（例：「ほぐし60分＋お好きな部位10分」）から、ある項目の分数を読む */
const partMinutes = (c: Course, label: string) => Number(c.breakdown?.match(new RegExp(`${label}[^＋+\\d]*(\\d+)分`))?.[1] ?? 0)
const plus = partMinutes(c70, 'お好きな部位')
const base70 = partMinutes(c70, 'ほぐし')
const base100 = partMinutes(c100, 'ほぐし')
// 内訳が読めないまま「0分」と出さない（data/menu.ts の breakdown の書き方を変えたときにビルドで気づく）
if (!plus || !base70 || !base100) throw new Error('[menu/body-care] data/menu.ts の内訳（breakdown）から分数を読めません')

/** 「計70分」（サービスの時間を含むコース）・「45分」 */
const timeLabel = (c: Course) => (c.breakdown ? `計${c.minutes}分` : `${c.minutes}分`)

const verifiedLabel = (() => {
  const [y, m, d] = MENU_VERIFIED_AT.split('-').map(Number)
  return `${y}年${m}月${d}日`
})()

const description = `首・肩・背中・腰・脚を手でほぐす、もみほぐしのコース。${c45.minutes}分${yen(c45.price)}、${base70}分＋${plus}分サービスの計${c70.minutes}分${yen(c70.price)}（${c70.perk}）など${courses.length}種類。営業${SHOP_INFO.openTime}〜${SHOP_INFO.closeTime}（最終受付${SHOP_INFO.lastOrder}）・当日予約可・無料駐車場。`

export const metadata: Metadata = {
  title: 'もみほぐし（ボディケア）の料金・コース｜MARISA 君津店',
  description,
  keywords: ['君津 もみほぐし 70分', '君津 ボディケア', 'もみほぐし 70分', 'もみほぐし 100分', 'もみほぐし 120分'],
  openGraph: {
    siteName: SHOP_INFO.name,
    title: 'もみほぐし（ボディケア）の料金・コース｜MARISA 君津店',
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
  { term: 'ほぐす部位', desc: '首・肩・背中・腰・脚。コースの時間に合わせて配分します。' },
  { term: '姿勢', desc: 'ベッドの上で、うつぶせ・横向き・仰向け。' },
  { term: '服装', desc: '着替えはお店にご用意しています。仕事帰りの服のままでどうぞ。' },
  { term: '強さ', desc: 'はじめにご希望をうかがいます。施術の途中でも変えられます。' },
]

const PLUS_EXAMPLES = ['肩・首まわりを、もう少し長めに', '腰・背中まわりを、ていねいに', '脚・ふくらはぎにも時間を']

const TIME_GUIDE: { c: Course; use: string }[] = [
  { c: c45, use: '首・肩・背中・腰など、気になる所を中心にほぐします。' },
  { c: c70, use: `全身をひととおり。そのうえで、お好きな部位に${plus}分。` },
  { c: c100, use: `全身を時間をかけて。さらに、お好きな部位に${plus}分。` },
  { c: c120, use: 'いちばん長いコース。全身をたっぷり時間をかけてほぐします。' },
]

const STEPS = [
  { title: '受付', desc: 'ご予約のお名前をお伝えください。駐車場は無料です（店舗前・店舗裏）。' },
  { title: 'お着替え', desc: '着替えはお店にご用意しています。' },
  {
    title: 'ご希望の確認',
    desc: `ほぐしてほしい部位と、強さの好みをうかがいます。計${c70.minutes}分・計${c100.minutes}分では、＋${plus}分を使う部位も決めます。`,
  },
  { title: '施術', desc: 'うつぶせ・横向き・仰向けと姿勢を変えながらほぐします。強さは途中でも変えられます。' },
  { title: 'お会計', desc: `お着替えのあと、お会計です。${SHOP_INFO.payment.join('・')}が使えます。` },
]

const NOTES: { term: string; desc: ReactNode }[] = [
  {
    term: '強さの調整',
    desc: 'はじめにご希望をうかがいます。施術の途中でも「もう少し強く」「弱めに」と、遠慮なくお声がけください。',
  },
  {
    term: '指名料',
    desc: (
      <>
        スタッフを指名する場合は、指名料{yen(NOMINATION_FEE)}がかかります。
        <Link href="/staff" className="ml-1 text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500">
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
        <a href={PHONE_TEL} className="text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500">
          {PHONE}
        </a>
        ）でご確認ください。
      </>
    ),
  },
  { term: '受けられない場合', desc: '妊娠中の方・おけがのある方・咳やくしゃみが続いている方は、お断りする場合があります。' },
  { term: '体調について', desc: '痛み・しびれ・発熱など体調に不安があるときは、施術を控えて医療機関にご相談ください。' },
  { term: 'ご予約の枠', desc: `ご予約の枠（約${slotMin}〜${slotMax}分）には、お着替えとご相談の時間が含まれます。` },
]

// このページだけの質問（FAQPage は、ページに見えている質問と同じ文だけ）
const faqs = [
  {
    q: `「＋${plus}分」のサービスは、どこに使えますか？`,
    a: 'お好きな部位に使えます。肩・首まわりをもう少し長く、腰を中心に、脚にも、などです。施術の前のご希望の確認のときにお伝えください。',
  },
  {
    q: `計${c70.minutes}分のコースは、どこで予約すれば${yen(c70.price)}になりますか？`,
    a: `${c70.condition}お電話でご予約の場合は、そのときに料金をおたずねください。`,
  },
  {
    q: `${c45.minutes}分では、全身はほぐせませんか？`,
    a: `${c45.minutes}分は、首・肩・背中・腰など、気になる所を中心にほぐすコースです。全身をひととおりほぐしたい日は、計${c70.minutes}分以上のコースが合っています。`,
  },
  {
    q: `計${c100.minutes}分と${c120.minutes}分は、どうちがいますか？`,
    a: `計${c100.minutes}分は、全身のほぐし${base100}分に、お好きな部位の${plus}分を足したコースです（${c100.perk}）。${c120.minutes}分は、全身を${c120.minutes}分かけてほぐす、いちばん長いコースです。`,
  },
]

const RELATED = [
  {
    title: 'ほかのメニュー',
    links: [
      { label: 'メニュー・料金の一覧', href: '/menu' },
      { label: 'セットコース（ヘッドセット・足つぼセット）', href: '/menu/set' },
      { label: 'ヘッドケア（ドライヘッドスパ）', href: '/menu/head' },
      { label: '足つぼ・リフレクソロジー', href: '/menu/foot' },
      { label: '鍼灸メニュー', href: '/menu/acupuncture' },
    ],
  },
  {
    title: 'もみほぐしのガイド',
    links: [
      { label: '初めての方へ', href: '/first' },
      { label: 'もみほぐしとは', href: '/guide/what-is-momihogushi' },
      { label: 'コースの選び方', href: '/guide/course-selection' },
      { label: '施術のあとの過ごし方', href: '/guide/after-care' },
    ],
  },
  {
    title: '部位・場面から選ぶ',
    links: [
      { label: '肩・首まわり', href: '/symptom/stiff-shoulder' },
      { label: '腰・背中まわり', href: '/symptom/lower-back' },
      { label: '脚・足裏', href: '/symptom/leg-fatigue' },
      { label: '全身をほぐしたい日', href: '/symptom/fatigue' },
      { label: 'デスクワークのあと', href: '/symptom/desk-work' },
      { label: '仕事帰りに', href: '/scene/after-work' },
    ],
  },
]

const linkClass = 'text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500'

export default function BodyCarePage() {
  return (
    <>
      <JsonLd
        data={[
          serviceSchema({
            name: 'もみほぐし（ボディケア）',
            path: PATH,
            description: `首・肩・背中・腰・脚を手でほぐすリラクゼーションのメニュー。${courses
              .map((c) => (c.breakdown ? `${timeLabel(c)}（${c.breakdown}）` : timeLabel(c)))
              .join('・')}。`,
            courses,
            serviceType: 'もみほぐし',
          }),
          faqSchema(faqs),
        ]}
      />

      {/* ===== Hero ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16" data-cta="body-care-hero">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: 'メニュー・料金', href: '/menu' }, { label: 'もみほぐし（ボディケア）' }]} />
          <div className="mt-4 max-w-2xl">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">Body Care</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800">もみほぐし（ボディケア）</h1>
            <p className="mt-5 text-stone-700 text-sm leading-loose">
              首・肩・背中・腰・脚を、手でほぐすメニューです。
              時間は{c45.minutes}分から{c120.minutes}分まで、{courses.length}つのコースから選べます。
              全身をひととおりほぐすなら、計{c70.minutes}分が選びやすい長さです。
            </p>
            <p className="mt-5 text-sm text-stone-800">
              料金 <span className="font-en text-xl text-brown-600">{yen(minPrice)}〜{yen(maxPrice)}</span>
              <span className="ml-1 text-xs text-stone-600">（税込）</span>
            </p>
            <p className="mt-1 text-xs text-stone-600 leading-relaxed">
              営業 {SHOP_INFO.hours}。当日のご予約も受け付けています。{SHOP_INFO.parking}。
            </p>

            {/* 計70分（公式WEB予約の「ご予約特典」） */}
            <div data-course={c70.id} className="mt-6 bg-cream-50 border border-brown-300 p-5 lg:p-6">
              <p className="text-xs tracking-widest text-brown-600 mb-1">{c70.perk}のコース</p>
              <p className="text-base font-medium text-stone-800">{c70.name}</p>
              <p className="mt-1 flex items-baseline gap-2">
                <span className="font-en text-3xl text-brown-600">{yen(c70.price)}</span>
                <span className="text-xs text-stone-600">税込</span>
              </p>
              <p className="mt-3 text-sm text-stone-700 leading-relaxed">
                ほぐし{base70}分＋お好きな部位に{plus}分のサービス。合わせて{c70.minutes}分のコースです。
              </p>
              <p className="mt-2 text-xs text-stone-600 leading-relaxed">※{c70.condition}</p>
              <a
                href={HPB_COUPON_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={`mt-3 inline-block text-xs ${linkClass}`}
              >
                ホットペッパービューティーのクーポンを見る
              </a>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-4">
              <ReserveButton href={BMERIT_URL} label="空き状況を見る・予約する" cta="body-care-hero" />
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
              src="/LINE_ALBUM_もみほぐしMARISA_260615_11.jpg"
              alt="うつぶせのお客様の背中を、スタッフが腕に体重をのせてほぐしている様子"
              fill
              className="object-cover"
              sizes="(max-width: 1280px) 50vw, 640px"
            />
          </div>
          <div className="relative aspect-[4/3] lg:aspect-[16/9] overflow-hidden">
            <Image
              src="/LINE_ALBUM_もみほぐしMARISA_260615_13.jpg"
              alt="うつぶせのお客様の腕を後ろへ引きながら、肩まわりをほぐしている様子"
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
          <SectionHeader en="About" ja="もみほぐしで、おこなうこと" />
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p>MARISA 君津店のもみほぐしは、首・肩・背中・腰・脚を手でほぐすリラクゼーションのメニューです。</p>
            <p>ベッドの上で、うつぶせ・横向き・仰向けと姿勢を変えながらほぐしていきます。</p>
            <p>どこを長めにほぐすか、強さはどのくらいがよいか。はじめにご希望をうかがってから始めます。</p>
            <p>「今日は肩・首まわりを中心に」「脚も入れてほしい」など、遠慮なくお伝えください。</p>
            <p>
              頭のケアや足つぼも受けたい日は、
              <Link href="/menu/set" className={linkClass}>
                セットコース
              </Link>
              もあります。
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
        <div className="max-w-5xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="Courses"
            ja="料金・コース"
            lead="料金はすべて税込です。予約の画面でコースを選ぶと、空き状況を確かめられます。"
          />
          <div className="mt-10">
            <CourseCards ids={courses.map((c) => c.id)} cta="body-care-courses" columns={2} showDetailLink={false} />
          </div>
          <p className="mt-6 text-xs text-stone-600 leading-relaxed">
            料金は{verifiedLabel}に、公式WEB予約とホットペッパービューティーの掲載で確かめたものです。
            スタッフを指名する場合は、指名料{yen(NOMINATION_FEE)}がかかります。
          </p>
        </div>
      </section>

      {/* ===== +10分のサービス ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Service Time" ja={`「＋${plus}分」のサービスとは`} />
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p>
              計{c70.minutes}分と計{c100.minutes}分のコースには、{plus}分のサービスがつきます。
            </p>
            <p>
              全身をほぐす時間（{base70}分・{base100}分）とは別に、お好きな部位を{plus}分ほぐします。
            </p>
            <p>どこに使うかは、施術の前のご希望の確認のときにお伝えください。迷うときは、その場でご相談ください。</p>
          </div>
          <p className="mt-8 text-xs tracking-widest text-brown-600">使い方の例</p>
          <ul className="mt-3 grid sm:grid-cols-3 gap-3">
            {PLUS_EXAMPLES.map((t) => (
              <li key={t} className="border border-sand-200 bg-cream-100 px-4 py-3 text-sm text-stone-700 leading-relaxed">
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ===== 時間の選び方 ===== */}
      <section className="py-16 lg:py-24 bg-cream-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="How to Choose" ja="時間の選び方" lead="ほぐしたい範囲と、使える時間で選んでください。" />
          <table className="mt-8 w-full text-sm border-t border-sand-200">
            <caption className="sr-only">もみほぐしの時間の選び方と料金</caption>
            <tbody>
              {TIME_GUIDE.map(({ c, use }) => (
                <tr key={c.id} className="border-b border-sand-200">
                  <th scope="row" className="py-4 pr-4 text-left align-top whitespace-nowrap">
                    <span className="block font-medium text-stone-800">{timeLabel(c)}</span>
                    <span className="block mt-1 text-xs font-normal text-stone-600">予約の枠 約{c.slotMinutes}分</span>
                  </th>
                  <td className="py-4 pr-4 text-stone-700 align-top leading-relaxed">{use}</td>
                  <td className="py-4 text-right font-en text-base text-brown-600 whitespace-nowrap align-top">{yen(c.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-8 space-y-3 text-sm text-stone-700 leading-loose">
            <p>迷ったら、全身をひととおりほぐせる計{c70.minutes}分から。</p>
            <p>夜は、終わりの時間がコースの長さで変わります。予約の画面で時間を選んでください。</p>
          </div>
          <p className="mt-6 text-sm">
            <Link href="/guide/course-selection" className={linkClass}>
              コースの選び方をくわしく見る
            </Link>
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
      <section className="py-16 lg:py-24 bg-cream-50" data-cta="body-care-notes">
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
          <SectionHeader en="FAQ" ja="もみほぐしのよくある質問" />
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

      <BookingPanel cta="body-care-bottom" />
    </>
  )
}
