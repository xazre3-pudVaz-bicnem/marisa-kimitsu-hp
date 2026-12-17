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
import { courseById, yen } from '@/data/menu'

/*
 * 美容鍼（美顔鍼）。はり師・きゅう師の国家資格を持つスタッフ「なお」が担当。
 * 2026-12-16 に書き直し（厚生労働省「あはき・柔整広告ガイドライン」VI-3・VI-4）：
 * - 小顔・リフトアップ・たるみ・ハリ・くすみ・若返りなど、見た目の変化をうたわない（効果の表示になる）
 * - 起こりうること（お顔の内出血など）と、受けられない場合を先に書く
 * - 予約は公式WEB予約・電話のみ（ホットペッパービューティーには載せていない）
 * - 公式WEB予約のメニュー名は「美顔鍼（たるみやハリ 美容目的）」。このサイトでは「美顔鍼（美容目的）」と書く（オーナーに確認中：docs/content-rules.md）
 */
const course = courseById('beauty')
// 時間の決まっている曜日だけ（「その他の曜日：ご相談ください」は、文のあとの「ほかの曜日は…」で言う）
const scheduleText = ACUPUNCTURE_SCHEDULE.filter((s) => s.time.includes('〜'))
  .map((s) => `${s.day.replace('曜日', '')} ${s.time}`)
  .join('・')

export const metadata: Metadata = {
  title: '美容鍼（美顔鍼）｜はり師・きゅう師が担当｜MARISA 君津店',
  description: `お顔まわりに細い鍼を用いる、美容を目的としたメニュー（美顔鍼 ${yen(course.price)}・税込）。国家資格（はり師・きゅう師）を持つスタッフが担当。ご予約は公式WEB予約・お電話のみ。君津市杢師。`,
  keywords: ['君津 美容鍼', '君津 美顔鍼', '美容鍼 君津市', '美顔鍼 はり師'],
  openGraph: {
    siteName: SHOP_INFO.name,
    title: '美容鍼（美顔鍼）｜はり師・きゅう師が担当｜MARISA 君津店',
    description: `美顔鍼 ${yen(course.price)}（税込）。国家資格を持つスタッフが担当。公式WEB予約・お電話のみ。`,
    url: '/menu/beauty-acupuncture',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
    locale: 'ja_JP',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: '/menu/beauty-acupuncture' },
}

const FAQ = [
  {
    q: '美容鍼は、ホットペッパービューティーで予約できますか？',
    a: `美容鍼は、ホットペッパービューティーには載せていません。公式WEB予約か、お電話（${PHONE}）でご予約ください。`,
  },
  {
    q: '美容鍼は、何曜日に受けられますか？',
    a: `担当するスタッフの出勤日に合わせて、${scheduleText}が中心です。ほかの曜日は、お電話でご相談ください。`,
  },
  {
    q: '顔に鍼をするとき、痛みはありますか？',
    a: '鍼を刺すときにチクッと感じる方もいれば、ほとんど気にならない方もいます。感じ方には個人差があるので、不安なことは受ける前に担当者にお伝えください。',
  },
  {
    q: '美容鍼と、もみほぐしを続けて受けられますか？',
    a: 'ほかのコースと続けて受けたいときは、担当日と時間の都合があるため、お電話でご相談ください。',
  },
  {
    q: 'メイクをしたままでも受けられますか？',
    a: 'お顔に鍼を行うメニューのため、メイクのことはご予約のときにお電話でおたずねください。',
  },
]

export default function BeautyAcupuncturePage() {
  return (
    <>
      <JsonLd
        data={[
          serviceSchema({
            name: '美容鍼（美顔鍼）',
            path: '/menu/beauty-acupuncture',
            description: 'お顔まわりに細い鍼を用いる、美容を目的としたメニュー。はり師・きゅう師の国家資格を持つスタッフが担当。公式WEB予約・電話のみ。',
            courses: [course],
            serviceType: '美容鍼',
          }),
          faqSchema(FAQ),
        ]}
      />

      {/* ===== Header ===== */}
      <div className="bg-sand-100 pt-24 pb-12 lg:pt-32 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: 'メニュー・料金', href: '/menu' }, { label: '美容鍼（美顔鍼）' }]} />
          <div className="mt-4 max-w-3xl">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">Beauty Acupuncture</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800">
              美容鍼（美顔鍼）
              <span className="block mt-3 text-base lg:text-lg text-brown-600">はり師・きゅう師（国家資格）が担当します</span>
            </h1>
            <p className="mt-5 text-stone-700 text-sm leading-loose">
              お顔まわりに細い鍼を用いる、美容を目的としたメニューです。鍼を行うのは、国家資格（はり師・きゅう師）を持つスタッフ「なお」。
              料金は{yen(course.price)}（税込）です。
            </p>
            <div className="mt-6 border-l-2 border-brown-400 pl-5 py-3 bg-cream-50">
              <p className="text-sm font-medium text-stone-800">ご予約は公式WEB予約・お電話のみ</p>
              <p className="mt-1 text-xs text-stone-700 leading-relaxed">
                ホットペッパービューティーでは受け付けていません。担当日：{scheduleText}（ほかの曜日はお電話でご相談ください）。
              </p>
            </div>
            <div className="mt-6 flex flex-col sm:flex-row gap-3" data-cta="beauty-hero">
              <a
                href={BMERIT_URL}
                target="_blank"
                rel="noopener noreferrer"
                data-course="beauty"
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

      {/* ===== Course ===== */}
      <section className="py-16 lg:py-20 bg-cream-100" id="courses">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Course" ja="料金（税込）" />
          <div className="mt-8 max-w-xl">
            <CourseCards ids={[course.id]} cta="beauty-courses" columns={2} showDetailLink={false} />
          </div>
          <p className="mt-6 text-xs text-stone-600 leading-relaxed">
            ※ 料金は自費です（健康保険は使えません）。ご予約の枠は、ご確認の時間を含む目安です。
          </p>
        </div>
      </section>

      {/* ===== Staff ===== */}
      <section className="py-16 lg:py-20 bg-cream-50">
        <div className="max-w-5xl mx-auto px-5 lg:px-8 grid md:grid-cols-[220px_1fr] gap-8 items-start">
          <div className="relative aspect-[3/4] w-full max-w-[220px] overflow-hidden rounded-sm bg-sand-200">
            <Image src="/S__15343701.jpg" alt="美容鍼を担当するスタッフ「なお」" fill className="object-cover" sizes="220px" />
          </div>
          <div>
            <SectionHeader en="Practitioner" ja="担当するスタッフ" />
            <p className="mt-2 text-lg text-stone-800">なお（はり師・きゅう師）</p>
            <p className="mt-4 text-sm text-stone-700 leading-loose">
              美容鍼の鍼は、すべて「なお」が行います。鍼を行う前に、今日の体調、鍼を受けたことがあるか、お肌の状態などをうかがってから始めます。
              わからないことは、遠慮なくおたずねください。
            </p>
            <p className="mt-3 text-sm text-stone-700 leading-loose">
              体のほうの鍼は
              <Link href="/menu/acupuncture" className="text-brown-600 underline underline-offset-2">
                鍼灸メニュー
              </Link>
              、スタッフについては
              <Link href="/staff" className="text-brown-600 underline underline-offset-2">
                スタッフ紹介
              </Link>
              をご覧ください。
            </p>
          </div>
        </div>
      </section>

      {/* ===== Before you book ===== */}
      <section className="py-16 lg:py-20 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Before You Book" ja="受ける前に知っておいてほしいこと" />
          <h3 className="mt-8 text-base font-medium text-stone-800">起こりうること</h3>
          <ul className="mt-3 space-y-2 text-sm text-stone-700 leading-relaxed list-disc pl-5">
            <li>
              鍼を行ったところに、内出血（青あざ）が出ることがあります。お顔は目につきやすく、消えるまでに日数がかかることもあるため、
              結婚式や撮影など大切な予定の直前は避けてください。
            </li>
            <li>受けたあとに、赤みやだるさを感じることがあります。</li>
            <li>まれに、受けている途中で気分が悪くなることがあります。そのときはすぐにお知らせください。</li>
          </ul>
          <h3 className="mt-8 text-base font-medium text-stone-800">次の方は、ご予約の前にご相談ください</h3>
          <ul className="mt-3 space-y-2 text-sm text-stone-700 leading-relaxed list-disc pl-5">
            <li>妊娠中の方、発熱のある方</li>
            <li>お顔に傷・炎症・肌荒れがある方</li>
            <li>金属アレルギーのある方</li>
            <li>血が止まりにくくなるお薬（血をサラサラにするお薬など）を飲んでいる方</li>
            <li>通院中の方（かかりつけの医師にご確認のうえでご相談ください）</li>
            <li>お酒を飲んだあとの方</li>
          </ul>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="py-16 lg:py-20 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="FAQ" ja="美容鍼のよくある質問" />
          <dl className="mt-8 divide-y divide-sand-200 border-y border-sand-200">
            {FAQ.map((f) => (
              <div key={f.q} className="py-5">
                <dt className="font-medium text-stone-800">{f.q}</dt>
                <dd className="mt-2 text-sm text-stone-700 leading-relaxed">{f.a}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <Link href="/menu/acupuncture" className="text-brown-600 border-b border-brown-300 pb-px">
              鍼灸メニュー
            </Link>
            <Link href="/menu" className="text-brown-600 border-b border-brown-300 pb-px">
              メニュー・料金一覧
            </Link>
            <Link href="/reservation" className="text-brown-600 border-b border-brown-300 pb-px">
              ご予約の方法
            </Link>
            <Link href="/access" className="text-brown-600 border-b border-brown-300 pb-px">
              アクセス・駐車場
            </Link>
          </div>
        </div>
      </section>

      <BookingPanel
        cta="beauty-bottom"
        acupunctureOnly
        title="美容鍼のご予約"
        lead={`公式WEB予約で「美顔鍼」を選ぶか、お電話でご予約ください。担当日：${scheduleText}。`}
      />
    </>
  )
}
