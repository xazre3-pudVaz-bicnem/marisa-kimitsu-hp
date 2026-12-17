import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import Breadcrumb from '@/components/ui/Breadcrumb'
import SectionHeader from '@/components/ui/SectionHeader'
import CourseCards from '@/components/sections/CourseCards'
import BookingPanel from '@/components/sections/BookingPanel'
import JsonLd from '@/components/seo/JsonLd'
import { faqSchema } from '@/lib/schema'
import { PHONE, SHOP_INFO } from '@/lib/constants'
import { courseById, yen } from '@/data/menu'

/*
 * 初めての方へ（2026-12-16 に書き直し）。
 * 事実の出どころ：ホットペッパービューティーの掲載（2026-12-16 に確認）
 *   こだわり条件「当日受付OK・着替えあり・ドリンクサービスあり・女性スタッフ在籍・2名以上の利用OK」、その他「メンズにもオススメ」、
 *   備考「ペアでご予約の場合はあらかじめ確認のお電話をください」、
 *   クーポンページの注意書き「妊娠中・お怪我のある方・咳・くしゃみ…が続く方はお断りをする場合があります」
 * 書かない（確かめていない）：予約なしの来店、リネンの交換、カーテンの仕切り、貴重品の保管、お子さま連れ、もみ返しの説明
 */
const signature = courseById('body-70')
const short = courseById('body-45')

export const metadata: Metadata = {
  title: '初めての方へ｜ご来店の流れ・服装・コースの選び方｜MARISA 君津店',
  description: `はじめての方へ。予約から受付・お着替え・もみほぐし・お会計までの流れ、服装、コースの選び方、受けられない場合をまとめました。迷ったら、もみほぐし計70分（${yen(signature.price)}）。営業${SHOP_INFO.hours}。`,
  keywords: ['君津 もみほぐし 初めて', 'もみほぐし 初めて 流れ', 'もみほぐし 服装', '君津 リラクゼーション 初めて'],
  openGraph: {
    siteName: SHOP_INFO.name,
    title: '初めての方へ｜ご来店の流れ・服装・コースの選び方｜MARISA 君津店',
    description: '予約から受付・お着替え・もみほぐし・お会計までの流れと、よくある質問。',
    url: '/first',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
    locale: 'ja_JP',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: '/first' },
}

const FACTS = [
  { label: '営業時間', value: SHOP_INFO.hours },
  { label: '当日予約', value: '空いていれば当日もOK' },
  { label: '駐車場', value: '無料（店舗前・店舗裏）' },
  { label: 'お着替え', value: 'ご用意しています' },
  { label: 'ドリンク', value: 'ご用意しています' },
  { label: 'お支払い', value: '現金・カード・PayPay' },
]

const FLOW = [
  {
    step: '01',
    title: 'ご予約',
    body: '公式WEB予約・ホットペッパービューティー・お電話から。空き状況は、公式WEB予約でメニューを選んだあとの日時の画面でわかります。',
  },
  {
    step: '02',
    title: 'ご来店',
    body: '店舗前・店舗裏の無料駐車場に停めてください。仕事帰りの服のままで大丈夫です。',
  },
  {
    step: '03',
    title: '受付・お着替え',
    body: 'お名前をお伝えください。お着替えをご用意しています。',
  },
  {
    step: '04',
    title: 'はじめに、うかがいます',
    body: 'ほぐしてほしいところ、力加減の好み、今日の体調をうかがいます。わからなければ「おまかせ」でも大丈夫です。',
  },
  {
    step: '05',
    title: 'もみほぐし',
    body: '力加減は途中でも変えられます。話さずに過ごしても、眠ってしまってもかまいません。',
  },
  {
    step: '06',
    title: 'お着替え・お会計',
    body: 'ドリンクで一息ついてから、お着替え・お会計です。現金・クレジットカード・PayPay が使えます。',
  },
]

const FAQ = [
  {
    q: '服装はどうすればいいですか？',
    a: 'お着替えをご用意しているので、仕事帰りの服のままで大丈夫です。',
  },
  {
    q: 'はじめてで、何分のコースを選べばいいかわかりません。',
    a: `迷ったら、もみほぐし計70分（60分＋10分・${yen(signature.price)}）がおすすめです。全身をひととおりほぐせる長さです。短めにしたいときは45分（${yen(short.price)}）もあります。計70分の料金は、公式WEB予約の「ご予約特典」またはホットペッパービューティーのクーポンの料金です。`,
  },
  {
    q: '予約しないで行っても大丈夫ですか？',
    a: `施術中は受付ができないことがあるため、来る前に公式WEB予約かお電話（${PHONE}）で空きをご確認ください。空いていれば当日のご予約もできます。`,
  },
  {
    q: '男性でも利用できますか？',
    a: 'はい、男性の方もご利用いただけます。お着替えをご用意しているので、仕事帰りのスーツのままでも大丈夫です。',
  },
  {
    q: '力加減は伝えられますか？',
    a: 'はい。はじめに好みをうかがい、途中でも「もう少し弱く・強く」といつでも変えられます。',
  },
  {
    q: '2人で一緒に受けられますか？',
    a: `ベッドは${SHOP_INFO.beds}台です。2名以上で同じ時間をご希望のときは、ご予約の前に確認のお電話をお願いします。`,
  },
  {
    q: '受けられないことはありますか？',
    a: '妊娠中の方、おけがのある方、咳・くしゃみが続いている方は、お断りする場合があります。体調に不安があるときは、ご予約の前にお電話でご相談ください。',
  },
]

export default function FirstPage() {
  return (
    <>
      <JsonLd data={faqSchema(FAQ)} />

      {/* ===== Header ===== */}
      <div className="bg-sand-100 pt-24 pb-12 lg:pt-32 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 grid gap-10 lg:grid-cols-[1.2fr_1fr] items-center">
          <div>
            <Breadcrumb items={[{ label: '初めての方へ' }]} />
            <p className="mt-4 font-en text-xs tracking-widest uppercase text-brown-600 mb-3">First Visit</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800">
              初めての方へ
              <span className="block mt-3 text-base lg:text-lg text-brown-600">ご来店の流れと、よくある質問</span>
            </h1>
            <p className="mt-5 text-stone-700 text-sm leading-loose">
              服装のこと、コースの選び方、当日の流れ。はじめての方からよくいただく質問を、ひとつのページにまとめました。
            </p>
            <dl className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              {FACTS.map((f) => (
                <div key={f.label} className="bg-cream-50 border border-sand-200 px-3 py-2.5">
                  <dt className="text-stone-600">{f.label}</dt>
                  <dd className="mt-0.5 text-stone-800 leading-snug">{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-sand-200">
            <Image
              src="/LINE_ALBUM_もみほぐしMARISA_260615_3.jpg"
              alt="あたたかい照明の施術ベッド"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 45vw"
              loading="eager"
              fetchPriority="high"
            />
          </div>
        </div>
      </div>

      {/* ===== Course ===== */}
      <section className="py-16 lg:py-20 bg-cream-50" id="course">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="Which Course"
            ja="はじめての方に選びやすいコース"
            lead="迷ったら計70分。短めなら45分、頭や足もほぐしたい日はセットコースを。"
          />
          <div className="mt-10">
            <CourseCards ids={['body-70', 'body-45', 'headset-60']} cta="first-courses" />
          </div>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <Link href="/menu#finder" className="text-brown-600 border-b border-brown-300 pb-px">
              時間・予算からコースを探す
            </Link>
            <Link href="/guide/course-selection" className="text-brown-600 border-b border-brown-300 pb-px">
              コースの選び方
            </Link>
            <Link href="/guide/what-is-momihogushi" className="text-brown-600 border-b border-brown-300 pb-px">
              もみほぐしとは
            </Link>
          </div>
        </div>
      </section>

      {/* ===== Flow ===== */}
      <section className="py-16 lg:py-20 bg-cream-100">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Visit Flow" ja="ご来店の流れ" />
          <ol className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {FLOW.map((f) => (
              <li key={f.step} className="bg-cream-50 border border-sand-200 p-6">
                <p className="font-en text-2xl font-light text-brown-500">{f.step}</p>
                <h3 className="mt-2 text-base font-medium text-stone-800">{f.title}</h3>
                <p className="mt-2 text-sm text-stone-700 leading-relaxed">{f.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="py-16 lg:py-20 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="FAQ" ja="はじめての方のよくある質問" />
          <dl className="mt-8 divide-y divide-sand-200 border-y border-sand-200">
            {FAQ.map((f) => (
              <div key={f.q} className="py-5">
                <dt className="font-medium text-stone-800">{f.q}</dt>
                <dd className="mt-2 text-sm text-stone-700 leading-relaxed">{f.a}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <Link href="/reservation" className="text-brown-600 border-b border-brown-300 pb-px">
              ご予約の方法
            </Link>
            <Link href="/access" className="text-brown-600 border-b border-brown-300 pb-px">
              アクセス・駐車場
            </Link>
            <Link href="/scene/men" className="text-brown-600 border-b border-brown-300 pb-px">
              男性の方へ
            </Link>
            <Link href="/guide/after-care" className="text-brown-600 border-b border-brown-300 pb-px">
              ほぐしたあとの過ごし方
            </Link>
            <Link href="/faq" className="text-brown-600 border-b border-brown-300 pb-px">
              よくある質問（すべて）
            </Link>
          </div>
        </div>
      </section>

      <BookingPanel cta="first-bottom" />
    </>
  )
}
