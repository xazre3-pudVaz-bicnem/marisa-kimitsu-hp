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
import { coursesBy, yen, NOMINATION_FEE, MENU_VERIFIED_AT, type Course } from '@/data/menu'
import { serviceSchema, faqSchema } from '@/lib/schema'

/*
 * セットコース（ヘッドセット・足つぼセット）。くらべる表・料金・内訳・予約の枠はすべて data/menu.ts から作る（直書きしない）。
 * 単体の合計とくらべた「お得」などの書き方はしない（料金と内訳だけ）
 */

const PATH = '/menu/set'
const headsets = coursesBy('headset')
const footsets = coursesBy('footset')
const setCourses = [...headsets, ...footsets]

/** 同じ時間のヘッドセットと足つぼセットを1行に並べる */
const minutesList = [...new Set(setCourses.map((c) => c.minutes))].sort((a, b) => a - b)
const ROWS = minutesList.map((m) => ({
  minutes: m,
  head: headsets.find((c) => c.minutes === m),
  foot: footsets.find((c) => c.minutes === m),
}))
const timesLabel = `${minutesList.join('・')}分`
const shortest = minutesList[0]
const second = minutesList[1] ?? minutesList[0]

const priceRange = (list: Course[]) => ({
  min: Math.min(...list.map((c) => c.price)),
  max: Math.max(...list.map((c) => c.price)),
})
const hs = priceRange(headsets)
const fs = priceRange(footsets)
const slotMin = Math.min(...setCourses.map((c) => c.slotMinutes))
const slotMax = Math.max(...setCourses.map((c) => c.slotMinutes))

/** 内訳（例：「もみほぐし45分＋ヘッドケア15分」）から、ある項目の分数を読む */
const partMinutes = (c: Course, label: string) => Number(c.breakdown?.match(new RegExp(`${label}[^＋+\\d]*(\\d+)分`))?.[1] ?? 0)
const headPart = partMinutes(headsets[0], 'ヘッドケア')
const footPart = partMinutes(footsets[0], '足つぼ')
// ヘッドケア・足つぼの時間が、どのコースでも同じか（同じときだけ「どのコースも同じ」と書く）
const partsFixed =
  headPart > 0 &&
  footPart > 0 &&
  headsets.every((c) => partMinutes(c, 'ヘッドケア') === headPart) &&
  footsets.every((c) => partMinutes(c, '足つぼ') === footPart)
const headPartLabel = partsFixed ? `ヘッドケア${headPart}分` : 'ヘッドケア'
const footPartLabel = partsFixed ? `足つぼ${footPart}分` : '足つぼ'

/** オーナーの指定の「おすすめ」（data/menu.ts の badge） */
const recommended = setCourses.find((c) => c.badge === 'おすすめ')

const verifiedLabel = (() => {
  const [y, m, d] = MENU_VERIFIED_AT.split('-').map(Number)
  return `${y}年${m}月${d}日`
})()

const slotOf = (r: (typeof ROWS)[number]) => {
  const slots = [r.head, r.foot].filter((c): c is Course => Boolean(c)).map((c) => c.slotMinutes)
  const lo = Math.min(...slots)
  const hi = Math.max(...slots)
  return lo === hi ? `約${lo}分` : `約${lo}〜${hi}分`
}

const description = `もみほぐし＋ヘッドケアの「ヘッドセット」${yen(hs.min)}〜と、もみほぐし＋足つぼの「足つぼセット」${yen(fs.min)}〜。${timesLabel}の内訳と料金を表でくらべられます。最終受付${SHOP_INFO.lastOrder}・当日予約可・無料駐車場。`

export const metadata: Metadata = {
  title: 'セットコース（ヘッドセット・足つぼセット）の料金｜MARISA 君津店',
  description,
  keywords: ['君津 もみほぐし セット', 'ヘッドセット', '足つぼセット', 'もみほぐし ドライヘッドスパ セット', 'もみほぐし 足つぼ セット', '君津 もみほぐし 90分'],
  openGraph: {
    siteName: SHOP_INFO.name,
    title: 'セットコース（ヘッドセット・足つぼセット）の料金｜MARISA 君津店',
    description,
    url: PATH,
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
    locale: 'ja_JP',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: PATH },
}

const linkClass = 'text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500'

const SETS = [
  {
    en: 'Head Set',
    name: 'ヘッドセット',
    parts: `もみほぐし＋ヘッドケア（ドライヘッドスパ）${partsFixed ? `${headPart}分` : ''}`,
    desc: 'もみほぐしに加えて、仰向けで頭皮・側頭部・首の付け根を手でほぐします。髪は濡らしません。',
    link: { label: 'ヘッドケア（ドライヘッドスパ）のページ', href: '/menu/head' },
  },
  {
    en: 'Foot Set',
    name: '足つぼセット',
    parts: `もみほぐし＋${footPartLabel}`,
    desc: 'もみほぐしに加えて、足裏を中心に手でほぐします。足つぼの強さは、その場で調整します。',
    link: { label: '足つぼ・リフレクソロジーのページ', href: '/menu/foot' },
  },
]

const CHOOSE = [
  {
    title: 'ヘッドセットが合う日',
    desc: '肩・首まわりから頭まで、まとめてほぐしたい日。デスクワークのあとに。髪を濡らさないので、仕事帰りにも。',
  },
  {
    title: '足つぼセットが合う日',
    desc: '立ち仕事のあとや、よく歩いた日。全身と足裏を、まとめてほぐしたい日に。',
  },
]

/** 時間ごとの目安（data/menu.ts のひとことの説明に合わせる。無い時間は出さない） */
const TIME_USE: Record<number, string> = {
  60: 'もみほぐしは短め。ヘッドセットは肩・首・背中、足つぼセットは上半身が中心です。',
  90: '全身のもみほぐしに、ヘッドケアか足つぼを組み合わせます。',
  120: '全身を時間をかけてほぐします。休日にゆっくり過ごしたい日に。',
}

const STEPS = [
  { title: '受付', desc: 'ご予約のお名前をお伝えください。駐車場は無料です（店舗前・店舗裏）。' },
  { title: 'お着替え', desc: '着替えはお店にご用意しています。' },
  { title: 'ご希望の確認', desc: '強さの好みと、もみほぐしで長めにほぐしてほしい部位をうかがいます。' },
  { title: 'もみほぐし', desc: 'ベッドの上で、姿勢を変えながらほぐします。強さは途中でも変えられます。' },
  {
    title: 'ヘッドケア・足つぼ',
    desc: 'ヘッドセットは、仰向けで頭皮・側頭部・首の付け根を。足つぼセットは、足裏を中心にほぐします。',
  },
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
  { term: 'ご予約の枠', desc: `ご予約の枠（約${slotMin}〜${slotMax}分）には、お着替えとご相談の時間が含まれます。` },
]

// このページだけの質問（FAQPage は、ページに見えている質問と同じ文だけ）
const faqs = [
  {
    q: 'ヘッドセットと足つぼセットは、どうちがいますか？',
    a: `もみほぐしに組み合わせるメニューがちがいます。ヘッドセットは${headPartLabel}、足つぼセットは${footPartLabel}です。どちらも${timesLabel}から選べます。`,
  },
  {
    q: `${shortest}分のセットでも、全身をほぐしてもらえますか？`,
    a: `${shortest}分のセットは、もみほぐしの時間が短めです。ヘッドセットは肩・首・背中、足つぼセットは上半身が中心です。全身もほぐしたい日は、${second}分以上のセットが合っています。`,
  },
  {
    q: 'ご予約の枠は、どのくらい見ておけばいいですか？',
    a: `${ROWS.map((r) => `${r.minutes}分のセットは${slotOf(r)}`).join('、')}が目安です。お着替えとご相談の時間を含みます。`,
  },
  {
    q: 'セットのもみほぐしで、長めにほぐす部位を選べますか？',
    a: 'はい。はじめのご希望の確認のときに、長めにほぐしてほしい部位をお伝えください。コースの時間の中で配分します。',
  },
]

const RELATED = [
  {
    title: '単体のメニュー',
    links: [
      { label: 'もみほぐし（ボディケア）', href: '/menu/body-care' },
      { label: 'ヘッドケア（ドライヘッドスパ）', href: '/menu/head' },
      { label: '足つぼ・リフレクソロジー', href: '/menu/foot' },
      { label: 'メニュー・料金の一覧', href: '/menu' },
    ],
  },
  {
    title: 'ガイド',
    links: [
      { label: 'コースの選び方', href: '/guide/course-selection' },
      { label: 'ドライヘッドスパ（ヘッドケア）とは', href: '/guide/head-care' },
      { label: '足つぼ・リフレクソロジーとは', href: '/guide/foot-reflexology' },
      { label: '初めての方へ', href: '/first' },
    ],
  },
  {
    title: '部位・場面から選ぶ',
    links: [
      { label: 'デスクワークのあと', href: '/symptom/desk-work' },
      { label: '脚・足裏', href: '/symptom/leg-fatigue' },
      { label: '全身をほぐしたい日', href: '/symptom/fatigue' },
      { label: '休日にゆっくり', href: '/scene/holiday' },
    ],
  },
]

/** くらべる表の1つのます（料金・内訳・予約の枠） */
function SetCell({ c }: { c?: Course }) {
  if (!c) return <span className="text-stone-600">―</span>
  return (
    <>
      <span className="block font-en text-lg text-brown-600">{yen(c.price)}</span>
      <span className="block mt-1 text-xs text-stone-700 leading-relaxed">{c.breakdown}</span>
      <span className="block mt-1 text-xs text-stone-600">予約の枠 約{c.slotMinutes}分</span>
    </>
  )
}

export default function SetPage() {
  return (
    <>
      <JsonLd
        data={[
          serviceSchema({
            name: 'セットコース（ヘッドセット・足つぼセット）',
            path: PATH,
            description: `もみほぐしに、ヘッドケア（ドライヘッドスパ）または足つぼを組み合わせるセットコース。${timesLabel}。`,
            courses: setCourses,
            serviceType: 'もみほぐしのセットコース',
          }),
          faqSchema(faqs),
        ]}
      />

      {/* ===== Hero ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16" data-cta="set-hero">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: 'メニュー・料金', href: '/menu' }, { label: 'セットコース' }]} />
          <div className="mt-4 max-w-2xl">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">Set Courses</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800 leading-snug">
              セットコース（ヘッドセット・足つぼセット）
            </h1>
            <p className="mt-5 text-stone-700 text-sm leading-loose">
              もみほぐしに、頭のケア（ドライヘッドスパ）か足つぼを組み合わせるコースです。
              どちらも{timesLabel}から選べます。
              ひとつのご予約で、続けて受けていただけます。
            </p>
            <dl className="mt-5 space-y-1 text-sm text-stone-800">
              <div className="flex flex-wrap items-baseline gap-x-3">
                <dt>ヘッドセット</dt>
                <dd>
                  <span className="font-en text-xl text-brown-600">{yen(hs.min)}</span>〜
                  <span className="font-en text-xl text-brown-600">{yen(hs.max)}</span>
                </dd>
              </div>
              <div className="flex flex-wrap items-baseline gap-x-3">
                <dt>足つぼセット</dt>
                <dd>
                  <span className="font-en text-xl text-brown-600">{yen(fs.min)}</span>〜
                  <span className="font-en text-xl text-brown-600">{yen(fs.max)}</span>
                </dd>
              </div>
            </dl>
            <p className="mt-2 text-xs text-stone-600 leading-relaxed">
              料金は税込。営業 {SHOP_INFO.hours}。当日のご予約も受け付けています。{SHOP_INFO.parking}。
            </p>
            <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-4">
              <ReserveButton href={BMERIT_URL} label="空き状況を見る・予約する" cta="set-hero" />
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
              src="/LINE_ALBUM_もみほぐしMARISA_260615_6.jpg"
              alt="うつぶせのお客様の腰まわりを、スタッフが両手でほぐしている様子"
              fill
              className="object-cover"
              sizes="(max-width: 1280px) 50vw, 640px"
            />
          </div>
          <div className="relative aspect-[4/3] lg:aspect-[16/9] overflow-hidden">
            <Image
              src="/LINE_ALBUM_もみほぐしMARISA_260615_26.jpg"
              alt="仰向けのお客様の首の付け根から肩にかけて、タオルの上から手を当てている様子"
              fill
              className="object-cover object-[center_35%]"
              sizes="(max-width: 1280px) 50vw, 640px"
            />
          </div>
        </div>
      </div>

      {/* ===== About ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-4xl mx-auto px-5 lg:px-8">
          <SectionHeader en="About" ja="2つのセットの中身" />
          <div className="mt-8 max-w-3xl space-y-4 text-sm text-stone-700 leading-loose">
            <p>セットコースは、もみほぐしと、もうひとつのメニューを続けて受けるコースです。</p>
            <p>
              MARISA 君津店には、ヘッドセットと足つぼセットがあります。どちらも{timesLabel}から選べます。
            </p>
            {partsFixed && (
              <p>
                コースが長くなると、もみほぐしの時間が長くなります。ヘッドケア（{headPart}分）・足つぼ（{footPart}
                分）の時間は、どのコースも同じです。
              </p>
            )}
            <p>着替えはお店にご用意しています。</p>
          </div>
          <div className="mt-10 grid md:grid-cols-2 gap-5">
            {SETS.map((s) => (
              <div key={s.name} className="border border-sand-200 bg-cream-100 p-6 lg:p-7">
                <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-2">{s.en}</p>
                <h3 className="text-lg font-light tracking-wide text-stone-800">{s.name}</h3>
                <p className="mt-1 text-xs text-stone-600">{s.parts}</p>
                <p className="mt-4 text-sm text-stone-700 leading-relaxed">{s.desc}</p>
                <p className="mt-4 text-sm">
                  <Link href={s.link.href} className={linkClass}>
                    {s.link.label}
                  </Link>
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== 内訳・料金をくらべる＋コース ===== */}
      <section className="py-16 lg:py-24 bg-sand-100" id="courses">
        <div className="max-w-6xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="Compare"
            ja="内訳と料金をくらべる"
            lead="同じ時間のヘッドセットと足つぼセットを、横に並べました。料金はすべて税込です。"
          />
          <div className="mt-10 max-w-4xl overflow-x-auto">
            <table className="w-full text-sm bg-cream-50 border border-sand-200">
              <caption className="sr-only">ヘッドセットと足つぼセットの内訳・料金・予約の枠（税込）</caption>
              <thead>
                <tr className="border-b border-sand-200 bg-cream-100">
                  <th scope="col" className="py-3 px-3 lg:px-5 text-left text-xs font-medium tracking-widest text-stone-600 w-16">
                    時間
                  </th>
                  <th scope="col" className="py-3 px-3 lg:px-5 text-left font-medium text-stone-800">
                    ヘッドセット
                    <span className="block text-xs font-normal text-stone-600">もみほぐし＋ヘッドケア</span>
                  </th>
                  <th scope="col" className="py-3 px-3 lg:px-5 text-left font-medium text-stone-800">
                    足つぼセット
                    <span className="block text-xs font-normal text-stone-600">もみほぐし＋足つぼ</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map((r) => (
                  <tr key={r.minutes} className="border-b border-sand-200 align-top">
                    <th scope="row" className="py-4 px-3 lg:px-5 text-left font-medium text-stone-800 whitespace-nowrap">
                      {r.minutes}分
                    </th>
                    <td className="py-4 px-3 lg:px-5">
                      <SetCell c={r.head} />
                    </td>
                    <td className="py-4 px-3 lg:px-5">
                      <SetCell c={r.foot} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-stone-600 leading-relaxed">
            予約の枠は、お着替えとご相談の時間を含む目安です。料金は{verifiedLabel}に、公式WEB予約とホットペッパービューティーの掲載で確かめたものです。
          </p>

          <h3 className="mt-14 text-base font-medium text-stone-800 tracking-wide">ヘッドセット（もみほぐし＋ヘッドケア）</h3>
          <div className="mt-4">
            <CourseCards ids={headsets.map((c) => c.id)} cta="set-headset-courses" columns={3} showDetailLink={false} />
          </div>
          <h3 className="mt-12 text-base font-medium text-stone-800 tracking-wide">足つぼセット（もみほぐし＋足つぼ）</h3>
          <div className="mt-4">
            <CourseCards ids={footsets.map((c) => c.id)} cta="set-footset-courses" columns={3} showDetailLink={false} />
          </div>
          <p className="mt-6 text-xs text-stone-600 leading-relaxed">
            スタッフを指名する場合は、指名料{yen(NOMINATION_FEE)}がかかります。
          </p>
        </div>
      </section>

      {/* ===== どちらを選ぶか ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="How to Choose" ja="どちらのセットにするか" lead="ほぐしたい所と、使える時間で選んでください。" />
          <div className="mt-8 grid sm:grid-cols-2 gap-4">
            {CHOOSE.map((c) => (
              <div key={c.title} className="border border-sand-200 bg-cream-100 p-5">
                <h3 className="text-sm font-medium text-stone-800 tracking-wide mb-2">{c.title}</h3>
                <p className="text-sm text-stone-700 leading-relaxed">{c.desc}</p>
              </div>
            ))}
          </div>
          <table className="mt-8 w-full text-sm border-t border-sand-200">
            <caption className="sr-only">セットコースの時間の目安</caption>
            <tbody>
              {ROWS.filter((r) => TIME_USE[r.minutes]).map((r) => (
                <tr key={r.minutes} className="border-b border-sand-200">
                  <th scope="row" className="py-4 pr-4 text-left align-top font-medium text-stone-800 whitespace-nowrap">
                    {r.minutes}分
                  </th>
                  <td className="py-4 text-stone-700 align-top leading-relaxed">{TIME_USE[r.minutes]}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-8 space-y-3 text-sm text-stone-700 leading-loose">
            {recommended && <p>迷ったら、店のおすすめの「{recommended.name}」から。</p>}
            <p>
              ヘッドケアだけ・足つぼだけ・もみほぐしだけを受けたい日は、単体のメニューもあります（
              <Link href="/menu/head" className={linkClass}>
                ヘッドケア
              </Link>
              ・
              <Link href="/menu/foot" className={linkClass}>
                足つぼ
              </Link>
              ・
              <Link href="/menu/body-care" className={linkClass}>
                もみほぐし
              </Link>
              ）。
            </p>
          </div>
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
      <section className="py-16 lg:py-24 bg-cream-50" data-cta="set-notes">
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
          <SectionHeader en="FAQ" ja="セットコースのよくある質問" />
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

      <BookingPanel cta="set-bottom" />
    </>
  )
}
