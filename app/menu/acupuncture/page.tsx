import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import Breadcrumb from '@/components/ui/Breadcrumb'
import SectionHeader from '@/components/ui/SectionHeader'
import CourseCards from '@/components/sections/CourseCards'
import BookingPanel from '@/components/sections/BookingPanel'
import JsonLd from '@/components/seo/JsonLd'
import { faqSchema, serviceSchema } from '@/lib/schema'
import { ACUPUNCTURE_SCHEDULE, BMERIT_URL, PHONE, PHONE_TEL, SHOP_INFO } from '@/lib/constants'
import { coursesBy, courseById, yen } from '@/data/menu'

/*
 * 鍼灸メニュー（はり師・きゅう師の国家資格を持つスタッフ「なお」が担当。2026-06 のオーナーの指示で追加）。
 * 2026-12-16 に書き直し（厚生労働省「あはき・柔整広告ガイドライン」VI-3・VI-4）：
 * - 載せる：担当者と資格、担当日、料金（自費）、流れ、起こりうること、受けられない場合、問い合わせ先
 * - 載せない：効果・症状の名前・体験談・最上級の表現。「痛くない」も書かない
 * - このページを SNS 広告・リスティング・有料のポータルの着地先にしない（広告になり、あはき法7条の制限がかかる。docs/content-rules.md）
 */
const courses = coursesBy('acupuncture')
const minPrice = Math.min(...courses.filter((c) => c.minutes > 0).map((c) => c.price))
// 時間の決まっている曜日だけ（「その他の曜日：ご相談ください」は、文のあとの「ほかの曜日は…」で言う）
const scheduleText = ACUPUNCTURE_SCHEDULE.filter((s) => s.time.includes('〜'))
  .map((s) => `${s.day.replace('曜日', '')} ${s.time}`)
  .join('・')

export const metadata: Metadata = {
  title: '鍼灸メニュー｜はり師・きゅう師が担当｜MARISA 君津店',
  description: `国家資格（はり師・きゅう師）を持つスタッフが担当する鍼灸メニュー。もみほぐし30分＋鍼1部位${yen(courseById('acu-30').price)}ほか。担当日は金曜・土曜が中心。ご予約は公式WEB予約・お電話のみ。君津市杢師。`,
  keywords: ['君津 鍼灸', '君津 鍼', '君津 はり', 'はり師 きゅう師 君津', '君津 鍼 もみほぐし'],
  openGraph: {
    siteName: SHOP_INFO.name,
    title: '鍼灸メニュー｜はり師・きゅう師が担当｜MARISA 君津店',
    description: `もみほぐし30分＋鍼1部位${yen(courseById('acu-30').price)}ほか。国家資格を持つスタッフが担当。公式WEB予約・お電話のみ。`,
    url: '/menu/acupuncture',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
    locale: 'ja_JP',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: '/menu/acupuncture' },
}

const FAQ = [
  {
    q: 'ホットペッパービューティーから予約できますか？',
    a: `鍼灸メニューは、ホットペッパービューティーには載せていません。公式WEB予約（「鍼」のコースを選びます）か、お電話（${PHONE}）でご予約ください。`,
  },
  {
    q: 'いつ受けられますか？',
    a: `担当するスタッフの出勤日に合わせて、${scheduleText}が中心です。ほかの曜日は、お電話でご相談ください。`,
  },
  {
    q: '鍼だけを受けることはできますか？',
    a: `鍼灸メニューは、もみほぐしと鍼1部位を組み合わせたコースです。ほかのコースに鍼を足したいときは「鍼1部位オプション」（${yen(courseById('acu-option').price)}）をお選びください。`,
  },
  {
    q: '鍼は痛いですか？',
    a: '鍼を刺すときにチクッと感じる方もいれば、ほとんど気にならない方もいます。感じ方には個人差があるので、不安なことは受ける前に担当者にお伝えください。',
  },
  {
    q: 'もみほぐしと何が違いますか？',
    a: 'もみほぐしはリラクゼーションとして手でほぐすものです。鍼は、国家資格（はり師）を持つ人だけが行えます。当店では、資格を持つスタッフが鍼を担当します。',
  },
]

const FLOW = [
  { step: '01', title: 'ご予約', body: '公式WEB予約で「鍼」のコースを選ぶか、お電話でご予約ください。担当日以外の日は、お電話でご相談ください。' },
  { step: '02', title: 'ご来店・ご確認', body: '今日の体調、鍼を受けたことがあるか、気になる部位などをうかがいます。服用中のお薬があればお伝えください。' },
  { step: '03', title: 'もみほぐし', body: 'お着替えのあと、コースの時間に合わせて全身または気になる部位をほぐします。' },
  { step: '04', title: '鍼（1部位）', body: '担当者が部位を確かめて、鍼を行います。途中で気分がすぐれないときは、すぐにお知らせください。' },
  { step: '05', title: 'お着替え・お会計', body: '終わったら体調をうかがってから、お着替え・お会計です。' },
]

export default function AcupuncturePage() {
  return (
    <>
      <JsonLd
        data={[
          serviceSchema({
            name: '鍼灸メニュー（もみほぐし＋鍼）',
            path: '/menu/acupuncture',
            description: 'はり師・きゅう師の国家資格を持つスタッフが担当する、もみほぐしと鍼1部位を組み合わせたコース。公式WEB予約・電話のみ。',
            courses,
            serviceType: '鍼灸',
          }),
          faqSchema(FAQ),
        ]}
      />

      {/* ===== Header ===== */}
      <div className="bg-sand-100 pt-24 pb-12 lg:pt-32 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: 'メニュー・料金', href: '/menu' }, { label: '鍼灸メニュー' }]} />
          <div className="mt-4 max-w-3xl">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">Acupuncture</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800">
              鍼灸メニュー
              <span className="block mt-3 text-base lg:text-lg text-brown-600">はり師・きゅう師（国家資格）が担当します</span>
            </h1>
            <p className="mt-5 text-stone-700 text-sm leading-loose">
              もみほぐしと、鍼1部位を組み合わせたコースです。鍼を行うのは、国家資格（はり師・きゅう師）を持つスタッフ「なお」。
              料金は{yen(minPrice)}から（税込）です。
            </p>
            <div className="mt-6 border-l-2 border-brown-400 pl-5 py-3 bg-cream-50">
              <p className="text-sm font-medium text-stone-800">ご予約は公式WEB予約・お電話のみ</p>
              <p className="mt-1 text-xs text-stone-700 leading-relaxed">
                ホットペッパービューティーでは受け付けていません。担当日：{scheduleText}（ほかの曜日はお電話でご相談ください）。
              </p>
            </div>
            <div className="mt-6 flex flex-col sm:flex-row gap-3" data-cta="acupuncture-hero">
              <a
                href={BMERIT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center bg-brown-500 text-cream-50 px-7 py-3.5 text-sm tracking-widest hover:bg-brown-600"
              >
                空き状況を見る・予約する
              </a>
              <a
                href={PHONE_TEL}
                className="inline-flex items-center justify-center border border-brown-400 text-brown-600 px-7 py-3.5 text-sm tracking-widest hover:bg-cream-50"
              >
                電話で予約・相談（{PHONE}）
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* ===== Staff ===== */}
      <section className="py-16 lg:py-20 bg-cream-50">
        <div className="max-w-5xl mx-auto px-5 lg:px-8 grid md:grid-cols-[220px_1fr] gap-8 items-start">
          <div className="relative aspect-[3/4] w-full max-w-[220px] overflow-hidden rounded-sm bg-sand-200">
            <Image src="/S__15343701.jpg" alt="鍼灸を担当するスタッフ「なお」" fill className="object-cover" sizes="220px" />
          </div>
          <div>
            <SectionHeader en="Practitioner" ja="担当するスタッフ" />
            <p className="mt-2 text-lg text-stone-800">なお（はり師・きゅう師）</p>
            <p className="mt-4 text-sm text-stone-700 leading-loose">
              鍼は、すべて「なお」が行います。鍼を行う前に、今日の体調と気になる部位をうかがい、どこに鍼を行うかをご説明します。
              わからないことは、遠慮なくおたずねください。
            </p>
            <p className="mt-3 text-sm text-stone-700 leading-loose">
              スタッフについては
              <Link href="/staff" className="text-brown-600 underline underline-offset-2">
                スタッフ紹介
              </Link>
              をご覧ください。
            </p>
          </div>
        </div>
      </section>

      {/* ===== Courses ===== */}
      <section className="py-16 lg:py-20 bg-cream-100" id="courses">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Courses" ja="コース・料金（税込）" lead="もみほぐしの時間で選べます。鍼はどのコースも1部位です。" />
          <div className="mt-10">
            <CourseCards ids={courses.map((c) => c.id)} cta="acupuncture-courses" showDetailLink={false} />
          </div>
          <p className="mt-6 text-xs text-stone-600 leading-relaxed">
            ※ 料金は自費です（健康保険は使えません）。ご予約の枠は、ご確認とお着替えの時間を含む目安です。
          </p>
        </div>
      </section>

      {/* ===== Flow ===== */}
      <section className="py-16 lg:py-20 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Flow" ja="当日の流れ" />
          <ol className="mt-8 space-y-6">
            {FLOW.map((f) => (
              <li key={f.step} className="flex gap-5">
                <span className="font-en text-2xl text-brown-500 w-10 shrink-0">{f.step}</span>
                <div>
                  <h3 className="text-base font-medium text-stone-800">{f.title}</h3>
                  <p className="mt-1 text-sm text-stone-700 leading-relaxed">{f.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ===== Risks ===== */}
      <section className="py-16 lg:py-20 bg-sand-100" aria-labelledby="risks">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Before You Book" ja="受ける前に知っておいてほしいこと" />
          <h3 className="mt-8 text-base font-medium text-stone-800">起こりうること</h3>
          <ul className="mt-3 space-y-2 text-sm text-stone-700 leading-relaxed list-disc pl-5">
            <li>鍼を行ったところに、内出血（青あざ）が出ることがあります。多くは日がたつと目立たなくなります。</li>
            <li>受けたあとに、だるさや眠気を感じることがあります。当日は無理をせずにお過ごしください。</li>
            <li>まれに、受けている途中で気分が悪くなることがあります。そのときはすぐにお知らせください。</li>
          </ul>
          <h3 className="mt-8 text-base font-medium text-stone-800">次の方は、ご予約の前にご相談ください</h3>
          <ul className="mt-3 space-y-2 text-sm text-stone-700 leading-relaxed list-disc pl-5">
            <li>妊娠中の方、発熱のある方、おけがのある方</li>
            <li>血が止まりにくくなるお薬（血をサラサラにするお薬など）を飲んでいる方</li>
            <li>通院中の方（かかりつけの医師にご確認のうえでご相談ください）</li>
            <li>お酒を飲んだあとの方</li>
          </ul>
          <p className="mt-6 text-sm text-stone-700 leading-relaxed">
            痛み・しびれ・発熱など体調に不安があるときは、施術を控えて医療機関にご相談ください。
          </p>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="py-16 lg:py-20 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="FAQ" ja="鍼灸メニューのよくある質問" />
          <dl className="mt-8 divide-y divide-sand-200 border-y border-sand-200">
            {FAQ.map((f) => (
              <div key={f.q} className="py-5">
                <dt className="font-medium text-stone-800">{f.q}</dt>
                <dd className="mt-2 text-sm text-stone-700 leading-relaxed">{f.a}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <Link href="/menu/beauty-acupuncture" className="text-brown-600 border-b border-brown-300 pb-px">
              美容鍼（美顔鍼）
            </Link>
            <Link href="/guide/what-is-momihogushi" className="text-brown-600 border-b border-brown-300 pb-px">
              もみほぐしと鍼灸の違い
            </Link>
            <Link href="/menu" className="text-brown-600 border-b border-brown-300 pb-px">
              メニュー・料金一覧
            </Link>
            <Link href="/reservation" className="text-brown-600 border-b border-brown-300 pb-px">
              ご予約の方法
            </Link>
          </div>
        </div>
      </section>

      <BookingPanel
        cta="acupuncture-bottom"
        acupunctureOnly
        title="鍼灸メニューのご予約"
        lead={`公式WEB予約で「鍼」のコースを選ぶか、お電話でご予約ください。担当日：${scheduleText}。`}
      />
    </>
  )
}
