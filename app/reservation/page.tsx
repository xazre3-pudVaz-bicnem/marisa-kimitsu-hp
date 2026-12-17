import type { Metadata } from 'next'
import Link from 'next/link'
import Breadcrumb from '@/components/ui/Breadcrumb'
import SectionHeader from '@/components/ui/SectionHeader'
import ReserveButton from '@/components/ui/ReserveButton'
import JsonLd from '@/components/seo/JsonLd'
import { faqSchema } from '@/lib/schema'
import { BMERIT_URL, HPB_COUPON_URL, HPB_URL, LINE_URL, PHONE, PHONE_TEL, SHOP_INFO } from '@/lib/constants'
import { NOMINATION_FEE, courseById, yen } from '@/data/menu'

/*
 * ご予約の方法（2026-12-16 に書き直し）。
 * - 空き状況はサイトでは作って見せない。公式WEB予約の「メニューを選ぶ → 日時・指名」の画面で見られる（lib/constants.ts の BMERIT_URL）
 * - LINE はまだ無い（LINE_URL があるときだけ出す）。「24時間受付」は確かめていないので書かない
 * - 電話で計70分の特典が使えるかは未確認（オーナーに確認中：docs/content-rules.md）
 */
const signature = courseById('body-70')

export const metadata: Metadata = {
  title: 'ご予約方法・空き状況の確認｜当日予約OK｜MARISA 君津店',
  description: `公式WEB予約・ホットペッパービューティー・お電話（${PHONE}）で予約できます。空き状況は予約ページで確認できます。営業${SHOP_INFO.hours}。鍼灸・美容鍼は公式WEB予約・お電話のみ。`,
  keywords: ['君津 もみほぐし 予約', '君津 リラクゼーション 予約', 'もみほぐし 予約方法', 'MARISA 君津 予約'],
  openGraph: {
    siteName: SHOP_INFO.name,
    title: 'ご予約方法・空き状況の確認｜MARISA 君津店',
    description: '公式WEB予約・ホットペッパービューティー・お電話でご予約いただけます。空き状況は予約ページの日時の画面で確認できます。',
    url: '/reservation',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
    locale: 'ja_JP',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: '/reservation' },
}

const STEPS = [
  { n: '1', title: '予約ページを開く', body: '「空き状況を見る・予約する」のボタンから、公式WEB予約のページを開きます。' },
  { n: '2', title: 'メニューを選ぶ', body: '受けたいコースを選びます。迷ったら、もみほぐし計70分（60分＋10分）がはじめての方にも選びやすいコースです。' },
  { n: '3', title: '日時を選ぶ（ここで空きがわかります）', body: '日付ごとに、予約できる時間が表示されます。スタッフの指名もこの画面で選べます。' },
  { n: '4', title: 'お名前・連絡先を入れて確定', body: '確定すると予約完了です。予約の内容は、予約ページの案内に沿ってご確認ください。' },
]

const CHANNELS = [
  {
    name: '公式WEB予約',
    href: BMERIT_URL,
    cta: 'reservation-official',
    good: ['すべてのメニュー（鍼灸・美容鍼も）', `ご予約特典：もみほぐし計70分 ${yen(signature.price)}`, '日時の画面で空き状況を確認', 'スタッフの指名'],
  },
  {
    name: 'ホットペッパービューティー',
    href: HPB_URL,
    cta: 'reservation-hpb',
    good: ['もみほぐし・ヘッドセット・足つぼセットなど', 'ホットペッパービューティーのクーポン', '口コミを見てから予約', 'ホットペッパービューティーのポイントが使える'],
    not: '鍼灸・美容鍼は載っていません',
  },
  {
    name: 'お電話',
    href: PHONE_TEL,
    cta: 'reservation-phone',
    good: ['すべてのメニュー', '2名以上で同じ時間に受けたいとき', '遅い時間に長めのコースを受けたいとき', '駐車場・道順のご相談'],
  },
]

const FAQ = [
  {
    q: '当日でも予約できますか？',
    a: '空いていれば、当日もご予約いただけます。空き状況は、公式WEB予約の日時の画面か、お電話でご確認ください。',
  },
  {
    q: '何時まで受け付けていますか？',
    a: `営業は${SHOP_INFO.hours}です。遅い時間に長めのコースを受けたいときは、お電話でご相談ください。`,
  },
  {
    q: '2人で同じ時間に受けられますか？',
    a: `ベッドは${SHOP_INFO.beds}台です。2名以上で同じ時間をご希望のときは、まずお電話でご相談ください。`,
  },
  {
    q: 'スタッフを指名できますか？',
    a: `できます。公式WEB予約では日時の画面で、ホットペッパービューティーでは予約の画面で選べます。指名料は${yen(NOMINATION_FEE)}です。`,
  },
  {
    q: 'クーポンや特典はありますか？',
    a: `公式WEB予約の「ご予約特典」（もみほぐし計70分 ${yen(signature.price)}）と、ホットペッパービューティーのクーポンがあります。条件はそれぞれの予約ページでご確認ください。`,
  },
  {
    q: '予約の変更やキャンセルはどうすればいいですか？',
    a: '予定が変わったときは、わかった時点で、予約したサイトの手順かお電話でご連絡ください。',
  },
]

export default function ReservationPage() {
  return (
    <>
      <JsonLd data={faqSchema(FAQ)} />

      {/* ===== Header ===== */}
      <div className="bg-sand-100 pt-24 pb-12 lg:pt-32 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: 'ご予約の方法' }]} />
          <div className="mt-4 max-w-3xl">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">Reservation</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800">ご予約の方法・空き状況の確認</h1>
            <p className="mt-5 text-stone-700 text-sm leading-loose">
              ご予約は、公式WEB予約・ホットペッパービューティー・お電話の3つから。空き状況は、公式WEB予約でメニューを選んだあとの日時の画面でわかります。
              営業は{SHOP_INFO.hours}、当日のご予約も受け付けています。
            </p>
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <ReserveButton cta="reservation-hero" label="空き状況を見る・予約する（公式）" />
              <ReserveButton href={PHONE_TEL} cta="reservation-hero" variant="outline" label={`電話する（${PHONE}）`} />
            </div>
          </div>
        </div>
      </div>

      {/* ===== How to check availability ===== */}
      <section className="py-16 lg:py-20 bg-cream-50" aria-labelledby="steps-title">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="How To Book" ja="公式WEB予約の流れ（空き状況の見かた）" />
          <ol className="mt-8 space-y-6">
            {STEPS.map((s) => (
              <li key={s.n} className="flex gap-5">
                <span className="font-en text-2xl text-brown-500 w-8 shrink-0">{s.n}</span>
                <div>
                  <h3 className="text-base font-medium text-stone-800">{s.title}</h3>
                  <p className="mt-1 text-sm text-stone-700 leading-relaxed">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-8 text-xs text-stone-600 leading-relaxed">
            ※ このサイトでは空き状況を表示していません。最新の空きは、予約ページの日時の画面でご確認ください。
          </p>
          <div className="mt-6">
            <ReserveButton cta="reservation-steps" label="公式WEB予約を開く" />
          </div>
        </div>
      </section>

      {/* ===== Channels ===== */}
      <section className="py-16 lg:py-20 bg-cream-100" aria-labelledby="channels">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Where To Book" ja="予約先ごとにできること" />
          <ul className="mt-10 grid gap-5 md:grid-cols-3">
            {CHANNELS.map((c) => (
              <li key={c.name} className="bg-cream-50 border border-sand-200 p-6 flex flex-col">
                <h3 className="text-lg font-medium text-stone-800">{c.name}</h3>
                <ul className="mt-4 space-y-2 text-sm text-stone-700 leading-relaxed flex-1">
                  {c.good.map((g) => (
                    <li key={g} className="flex gap-2">
                      <span aria-hidden className="text-brown-500">○</span>
                      <span>{g}</span>
                    </li>
                  ))}
                  {c.not && (
                    <li className="flex gap-2 text-stone-600">
                      <span aria-hidden>×</span>
                      <span>{c.not}</span>
                    </li>
                  )}
                </ul>
                <div className="mt-6">
                  <ReserveButton
                    href={c.href}
                    cta={c.cta}
                    variant={c.name === '公式WEB予約' ? 'dark' : 'outline'}
                    size="sm"
                    label={c.name === 'お電話' ? `電話する（${PHONE}）` : `${c.name}を開く`}
                  />
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-xs text-stone-600 leading-relaxed">
            ※ ホットペッパービューティーのクーポンは
            <a href={HPB_COUPON_URL} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2" data-cta="reservation-coupon">
              クーポンのページ
            </a>
            で条件をご確認ください。お電話でのご予約に特典が使えるかは、お電話のときにおたずねください。
            {LINE_URL ? '' : ' LINE での予約は受け付けていません。'}
          </p>
        </div>
      </section>

      {/* ===== Acupuncture & pairs ===== */}
      <section className="py-16 lg:py-20 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8 space-y-10">
          <div>
            <h2 className="text-xl font-light tracking-wide text-stone-800">鍼灸・美容鍼のご予約</h2>
            <p className="mt-3 text-sm text-stone-700 leading-loose">
              鍼灸・美容鍼は、公式WEB予約かお電話でご予約ください（ホットペッパービューティーには載っていません）。
              担当は国家資格（はり師・きゅう師）を持つスタッフで、担当日は金曜・土曜が中心です。
            </p>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <Link href="/menu/acupuncture" className="text-brown-600 border-b border-brown-300 pb-px">
                鍼灸メニュー
              </Link>
              <Link href="/menu/beauty-acupuncture" className="text-brown-600 border-b border-brown-300 pb-px">
                美容鍼（美顔鍼）
              </Link>
            </div>
          </div>
          <div>
            <h2 className="text-xl font-light tracking-wide text-stone-800">2名以上でのご来店</h2>
            <p className="mt-3 text-sm text-stone-700 leading-loose">
              ベッドは{SHOP_INFO.beds}台です。ご夫婦・ご家族・ご友人と同じ時間に受けたいときは、まずお電話でご相談ください。
            </p>
            <div className="mt-4 text-sm">
              <Link href="/scene/pair" className="text-brown-600 border-b border-brown-300 pb-px">
                ペア・ご夫婦・ご家族でのご利用
              </Link>
            </div>
          </div>
          <div>
            <h2 className="text-xl font-light tracking-wide text-stone-800">お電話について</h2>
            <p className="mt-3 text-sm text-stone-700 leading-loose">
              電話番号は{' '}
              <a href={PHONE_TEL} className="text-brown-600 underline underline-offset-2" data-cta="reservation-body">
                {PHONE}
              </a>
              、受付は営業時間内（{SHOP_INFO.hours}）です。施術中などで出られないときは、少し時間をおいておかけ直しいただくか、公式WEB予約をご利用ください。
            </p>
          </div>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="py-16 lg:py-20 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="FAQ" ja="ご予約のよくある質問" />
          <dl className="mt-8 divide-y divide-sand-200 border-y border-sand-200">
            {FAQ.map((f) => (
              <div key={f.q} className="py-5">
                <dt className="font-medium text-stone-800">{f.q}</dt>
                <dd className="mt-2 text-sm text-stone-700 leading-relaxed">{f.a}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <Link href="/first" className="text-brown-600 border-b border-brown-300 pb-px">
              初めての方へ
            </Link>
            <Link href="/menu" className="text-brown-600 border-b border-brown-300 pb-px">
              メニュー・料金
            </Link>
            <Link href="/access" className="text-brown-600 border-b border-brown-300 pb-px">
              アクセス・駐車場
            </Link>
            <Link href="/faq" className="text-brown-600 border-b border-brown-300 pb-px">
              よくある質問
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
