import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import SectionHeader from '@/components/ui/SectionHeader'
import ReserveButton from '@/components/ui/ReserveButton'
import TodayStatus from '@/components/ui/TodayStatus'
import CourseCards from '@/components/sections/CourseCards'
import ReviewSummary from '@/components/sections/ReviewSummary'
import BookingPanel from '@/components/sections/BookingPanel'
import YearEndNotice from '@/components/sections/YearEndNotice'
import { BMERIT_URL, HPB_URL, PHONE, PHONE_TEL, SHOP_INFO, DRIVE_FROM } from '@/lib/constants'
import { courseById, yen, SIGNATURE_COURSE_ID } from '@/data/menu'
import { getAllPosts, formatDate, CATEGORY_NAMES } from '@/lib/blog'

const signature = courseById(SIGNATURE_COURSE_ID)

export const metadata: Metadata = {
  title: '君津のもみほぐし・リラクゼーション｜夜0時まで・当日予約OK｜MARISA 君津店',
  description: `君津市杢師のもみほぐし・リラクゼーションサロン。10時〜0時営業（最終受付23時）・当日予約OK・無料駐車場あり。60分＋10分サービスの計70分コース${yen(signature.price)}。ヘッドケア・足つぼ・鍼灸も。君津駅から車で約5分。`,
  keywords: ['君津 もみほぐし', '君津 リラクゼーション', '君津 ドライヘッドスパ', '君津 足つぼ', '君津 もみほぐし 夜', '君津 当日予約', '君津 美容鍼', '君津 鍼灸'],
  openGraph: {
    siteName: SHOP_INFO.name,
    title: '君津のもみほぐし・リラクゼーション｜MARISA 君津店',
    description: `夜0時まで営業（最終受付23時）・当日予約OK・無料駐車場。60分＋10分サービスの計70分コース${yen(signature.price)}。`,
    url: '/',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
    locale: 'ja_JP',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: '/' },
}

// 記事の一覧は Vercel Blob（毎日の自動投稿）からも読むので ISR にする。公開の合図（/api/cron/daily-post）ですぐ描き直す
export const revalidate = 3600

// 店の要点（ホットペッパービューティーの掲載・公式WEB予約の店舗欄で確かめた事実だけ。lib/constants.ts）
const FACT_CHIPS = [
  '夜0時まで営業',
  `最終受付 ${SHOP_INFO.lastOrder}`,
  '当日予約OK',
  '無料駐車場',
  '男性の方も',
  `ペアOK（ベッド${SHOP_INFO.beds}台）`,
]

const FEATURES = [
  {
    head: `${SHOP_INFO.openTime}〜${SHOP_INFO.closeTime}`,
    label: '夜0時まで営業',
    desc: `最終受付は${SHOP_INFO.lastOrder}です。仕事帰りの時間にも、ゆっくり受けていただけます。`,
  },
  {
    head: 'Same Day',
    label: '当日のご予約',
    desc: '当日の空きは、公式WEB予約・ホットペッパービューティー・お電話で確かめられます。',
  },
  {
    head: 'Parking',
    label: '無料駐車場',
    desc: '店舗前と店舗裏（4台）に無料の駐車場があります。車でそのままお越しください。',
  },
  {
    head: `${SHOP_INFO.beds} Beds`,
    label: 'ペア・ご家族で',
    desc: 'ベッドが3台。ご夫婦やご友人と並んで受けられます（ペアのご予約は事前にお電話を）。',
  },
  {
    head: 'Men Welcome',
    label: '男性の方も',
    desc: '性別を問わずご利用いただけます。女性スタッフが在籍しています。',
  },
  {
    head: 'Acupuncture',
    label: '鍼灸・美容鍼も',
    desc: '国家資格（はり師・きゅう師）を持つスタッフが担当します。公式WEB予約・お電話のみ。',
  },
]

const AREAS = [
  { label: '肩・首まわり', href: '/symptom/stiff-shoulder' },
  { label: '腰・背中まわり', href: '/symptom/lower-back' },
  { label: '目元・頭まわり', href: '/symptom/eye-fatigue' },
  { label: '脚・足裏', href: '/symptom/leg-fatigue' },
  { label: '全身をほぐしたい日', href: '/symptom/fatigue' },
  { label: 'デスクワークのあと', href: '/symptom/desk-work' },
  { label: '車の運転のあと', href: '/symptom/commute-fatigue' },
  { label: '運動のあと', href: '/symptom/sports' },
]

const TIME_GUIDE = [
  { id: 'body-45', time: '45分', use: '肩・首まわりなど、気になるところを中心に' },
  { id: 'body-70', time: '計70分（60分＋10分）', use: '全身をひととおり。はじめての方にも選びやすい長さ' },
  { id: 'body-100', time: '計100分（90分＋10分）', use: '全身を時間をかけてほぐしたい日に' },
  { id: 'body-120', time: '120分', use: 'いちばん長いコース。休日にゆっくり' },
  { id: 'headset-60', time: 'ヘッドセット 60分〜', use: 'もみほぐしに、頭のケア（ドライヘッドスパ）15分を' },
  { id: 'footset-60', time: '足つぼセット 60分〜', use: 'もみほぐしに、足裏のケア30分を' },
]

// トップのよくある質問（要点だけ。全部は /faq。構造化データの FAQPage は /faq にだけ出す）
const HOME_FAQ = [
  {
    q: '夜は何時まで受けられますか？',
    a: `営業は${SHOP_INFO.hours.replace('（', '、').replace('）', '')}です。終わりの時間はコースの長さで変わるので、予約の画面で時間を選んでください。`,
  },
  {
    q: '当日の予約はできますか？',
    a: `できます。空き状況は公式WEB予約（コースを選んだあとの日時の画面）とホットペッパービューティーで見られます。お電話（${PHONE}）でもどうぞ。`,
  },
  {
    q: '駐車場はありますか？',
    a: `無料の駐車場があります（店舗前・店舗裏。店舗裏は4台）。${DRIVE_FROM.kimitsuStation.label}から車で${DRIVE_FROM.kimitsuStation.minutes}、館山自動車道の君津ICから${DRIVE_FROM.kimitsuIc.minutes}です。`,
  },
  {
    q: 'はじめてです。何分のコースがいいですか？',
    a: `全身をひととおりほぐせる「${signature.name}」（${yen(signature.price)}）が選びやすい長さです。気になるところだけなら45分、時間をかけたい日は100分・120分を。`,
  },
  {
    q: '二人で一緒に受けられますか？',
    a: `ベッドが${SHOP_INFO.beds}台あるので、ご夫婦・ご家族・ご友人と一緒に受けられます。ペアでのご予約は、あらかじめお電話で確認をお願いしています。`,
  },
  {
    q: '支払いの方法は？',
    a: `${SHOP_INFO.payment.join('・')}がご利用いただけます。`,
  },
]

export default async function TopPage() {
  const latestPosts = (await getAllPosts()).slice(0, 3)
  return (
    <>
      {/* ===== Hero ===== */}
      <section className="relative bg-cream-50 overflow-hidden" aria-labelledby="hero-title">
        <div className="absolute inset-0 lg:inset-auto lg:right-0 lg:top-0 lg:bottom-0 lg:w-[42%]">
          <Image
            src="/LINE_ALBUM_もみほぐしMARISA_260615_5.jpg"
            alt="ベッドでうつぶせになったお客様の背中を、セラピストが手でほぐしている様子"
            fill
            className="object-cover object-[center_30%] lg:object-top"
            preload
            sizes="(max-width: 1024px) 100vw, 42vw"
          />
          <div className="absolute inset-0 bg-cream-50/85 lg:bg-cream-50/5" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-5 lg:px-8 w-full pt-24 pb-14 lg:pt-36 lg:pb-24">
          <div className="max-w-xl">
            <p className="font-en text-xs tracking-widest text-brown-500 uppercase mb-5">Relaxation Salon in Kimitsu</p>
            <h1 id="hero-title" className="text-stone-800">
              <span className="block text-sm lg:text-base tracking-widest text-brown-600 mb-4">
                君津のもみほぐし・リラクゼーション MARISA
              </span>
              <span className="block text-[1.75rem] leading-snug sm:text-4xl lg:text-5xl font-light lg:leading-snug tracking-wide">
                仕事帰りにも、
                <br />
                ほっとひと息つける場所を。
              </span>
            </h1>
            <p className="mt-6 text-stone-700 leading-loose text-[15px]">
              君津市杢師のリラクゼーションサロンです。夜0時まで営業（最終受付{SHOP_INFO.lastOrder}）。
              当日のご予約も受け付けています。
            </p>

            <ul className="mt-5 flex flex-wrap gap-2" aria-label="お店の特徴">
              {FACT_CHIPS.map((c) => (
                <li key={c} className="text-xs tracking-wide text-brown-700 bg-cream-50/90 border border-sand-300 px-3 py-1.5">
                  {c}
                </li>
              ))}
            </ul>

            <div className="mt-5">
              <TodayStatus />
            </div>

            {/* 計70分のコース（公式WEB予約の「ご予約特典」） */}
            <div data-course={signature.id} className="mt-4 bg-cream-50/95 border border-brown-300 p-5">
              <p className="text-xs tracking-widest text-brown-600 mb-1">はじめての方にも選びやすいコース</p>
              <p className="text-base font-medium text-stone-800">{signature.name}</p>
              <p className="mt-1 flex items-baseline gap-2">
                <span className="font-en text-3xl text-brown-600">{yen(signature.price)}</span>
                <span className="text-xs text-stone-600">税込</span>
              </p>
              <p className="mt-2 text-xs text-stone-600 leading-relaxed">
                公式WEB予約の「ご予約特典」のコースです。ホットペッパービューティーでは対象のクーポンをお選びください。
              </p>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3" data-cta="hero">
              <a
                href={BMERIT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center bg-brown-500 text-cream-50 px-7 py-4 text-sm tracking-widest hover:bg-brown-600 transition-colors"
              >
                空き状況を見る・予約する
              </a>
              <a
                href={PHONE_TEL}
                className="inline-flex items-center justify-center border border-brown-400 bg-cream-50/90 text-brown-600 px-7 py-4 text-sm tracking-widest hover:bg-cream-100 transition-colors"
              >
                電話する（{PHONE}）
              </a>
            </div>
            <p className="mt-4 text-sm text-stone-700" data-cta="hero">
              <a href={HPB_URL} target="_blank" rel="noopener noreferrer" className="border-b border-brown-300 pb-px hover:text-brown-500">
                ホットペッパービューティーで予約
              </a>
              <span className="mx-3 text-sand-400" aria-hidden="true">
                ｜
              </span>
              <Link href="/menu" className="border-b border-brown-300 pb-px hover:text-brown-500">
                メニュー・料金を見る
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* ===== 年末年始のお知らせ（期間が過ぎると自動で消える） ===== */}
      <YearEndNotice />

      {/* ===== Menu ===== */}
      <section className="py-20 lg:py-28 bg-cream-50" id="menu">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="Menu"
            ja="メニュー・料金"
            lead="時間と、ほぐしたい部位で選べます。料金はすべて税込です。コースを決めたら、予約の画面で空き状況を確かめられます。"
          />
          <div className="mt-10">
            <CourseCards ids={['body-70', 'body-100', 'headset-90', 'body-45', 'headset-60', 'footset-60']} cta="home-courses" />
          </div>

          <div className="mt-14 grid lg:grid-cols-[1fr_1.4fr] gap-8 lg:gap-12 items-start">
            <div>
              <h3 className="text-lg font-light tracking-wide text-stone-800">時間で選ぶ目安</h3>
              <p className="mt-3 text-sm text-stone-700 leading-relaxed">
                迷ったら、全身をひととおりほぐせる計70分から。ほぐしてほしい部位や強さは、受付のときにお伝えください。
              </p>
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                <Link href="/menu" className="text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500">
                  すべてのメニュー・料金
                </Link>
                <Link href="/guide/course-selection" className="text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500">
                  コースの選び方
                </Link>
              </div>
            </div>
            <table className="w-full text-sm border-t border-sand-200">
              <caption className="sr-only">時間で選ぶコースの目安と料金</caption>
              <tbody>
                {TIME_GUIDE.map((row) => {
                  const c = courseById(row.id)
                  return (
                    <tr key={row.id} className="border-b border-sand-200">
                      <th scope="row" className="py-3 pr-4 text-left font-medium text-stone-800 whitespace-nowrap align-top">
                        {row.time}
                      </th>
                      <td className="py-3 pr-4 text-stone-700 align-top">{row.use}</td>
                      <td className="py-3 text-right font-en text-base text-brown-600 whitespace-nowrap align-top">
                        {yen(c.price)}
                        {row.id.endsWith('set-60') ? '〜' : ''}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ===== Features ===== */}
      <section className="py-20 lg:py-28 bg-sand-100">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Features" ja="通いやすさのこと" centered lead="夜の時間・駐車場・当日の予約。仕事のあとや休日に、思い立ったときに寄れるお店です。" />
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f) => (
              <div key={f.label} className="bg-cream-50 border border-sand-200 p-7">
                <p className="font-en text-lg font-light text-brown-500 tracking-wider mb-2">{f.head}</p>
                <h3 className="text-base font-medium text-stone-800 mb-2 tracking-wide">{f.label}</h3>
                <p className="text-sm text-stone-700 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Areas ===== */}
      <section className="py-20 lg:py-28 bg-cream-50">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="Choose by Area"
            ja="ほぐしたい部位・場面から選ぶ"
            centered
            lead="どこを中心にほぐしたいか、どんな一日のあとか。合うコースと、施術の流れをご案内します。"
          />
          <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {AREAS.map((c) => (
              <Link
                key={c.href}
                href={c.href}
                className="border border-sand-300 bg-cream-50 text-center py-5 px-3 text-sm text-stone-700 tracking-wide hover:border-brown-300 hover:text-brown-500 transition-colors"
              >
                {c.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Reviews ===== */}
      <section className="py-20 lg:py-28 bg-cream-100">
        <div className="max-w-4xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Reviews" ja="ホットペッパービューティーの口コミ" centered />
          <div className="mt-10">
            <ReviewSummary />
          </div>
        </div>
      </section>

      {/* ===== First Visit ===== */}
      <section className="py-20 lg:py-28 bg-stone-800 text-cream-50">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 grid lg:grid-cols-2 gap-14 items-center">
          <div>
            <SectionHeader en="First Visit" ja="はじめての方へ" light />
            <div className="mt-8 space-y-4 text-greige-300 text-sm leading-loose">
              <p>
                「何を着ていけばいい？」「強さを遠慮なく伝えられる？」はじめてのお店は、わからないことが多いものです。
              </p>
              <p>
                着替えはお店にご用意しています。強さや、ほぐしてほしい部位は、受付のときも施術の途中でも遠慮なくお伝えください。
                受付からお会計までの流れ、持ち物、受けられない場合のことを「初めての方へ」にまとめました。
              </p>
            </div>
            <div className="mt-8">
              <ReserveButton href="/first" label="初めての方へ" variant="light" size="md" cta="home-first" />
            </div>
          </div>
          <div className="space-y-4">
            <div className="relative aspect-[4/3] overflow-hidden rounded-sm">
              <Image
                src="/LINE_ALBUM_もみほぐしMARISA_260615_3.jpg"
                alt="あたたかい照明の施術ベッド"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="relative aspect-square overflow-hidden rounded-sm">
                <Image
                  src="/LINE_ALBUM_もみほぐしMARISA_260615_1.jpg"
                  alt="お店の正面の外観。屋根の上に「もみほぐし marisa」の看板"
                  fill
                  className="object-cover object-top"
                  sizes="(max-width: 1024px) 50vw, 25vw"
                />
              </div>
              <div className="relative aspect-square overflow-hidden rounded-sm">
                <Image
                  src="/LINE_ALBUM_もみほぐしMARISA_260615_4.jpg"
                  alt="店内の飾り棚"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 50vw, 25vw"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Concept ===== */}
      <section className="py-20 lg:py-28 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8 text-center">
          <SectionHeader en="Concept" ja="MARISAのこだわり" centered />
          <p className="mt-8 text-stone-700 leading-loose text-sm">
            「また来たい」と思っていただけるお店でありたい。
            <br />
            施術はもちろん、スタッフの接客・店内の清潔さ・通いやすさまで、細かなところを大切にしています。
            <br />
            <br />
            毎日の中に、自分をいたわる時間を。そのひとときを、丁寧にご用意します。
          </p>
          <div className="mt-8">
            <ReserveButton href="/concept" label="こだわりを見る" variant="outline" cta="home-concept" />
          </div>
        </div>
      </section>

      {/* ===== Access ===== */}
      <section className="py-20 lg:py-28 bg-sand-100" id="access">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Access" ja="アクセス・駐車場" centered />
          <div className="mt-10 grid lg:grid-cols-2 gap-10 items-start">
            <div>
              <dl className="space-y-5 text-sm text-stone-700 leading-loose">
                <div>
                  <dt className="text-xs tracking-widest text-stone-600 mb-1">住所</dt>
                  <dd>
                    〒{SHOP_INFO.postalCode} {SHOP_INFO.address}
                    <br />
                    <span className="text-stone-600">{SHOP_INFO.landmark}</span>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs tracking-widest text-stone-600 mb-1">営業時間</dt>
                  <dd>
                    {SHOP_INFO.hours}
                    <br />
                    <span className="text-stone-600">{SHOP_INFO.closedDays}</span>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs tracking-widest text-stone-600 mb-1">車・電車・バス</dt>
                  <dd>
                    {SHOP_INFO.station}
                    <br />
                    {SHOP_INFO.interchange}
                    <br />
                    {SHOP_INFO.bus}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs tracking-widest text-stone-600 mb-1">駐車場</dt>
                  <dd>{SHOP_INFO.parkingDetail}</dd>
                </div>
                <div>
                  <dt className="text-xs tracking-widest text-stone-600 mb-1">電話</dt>
                  <dd>
                    <a href={PHONE_TEL} className="font-en text-lg tracking-wider text-brown-600">
                      {PHONE}
                    </a>
                  </dd>
                </div>
              </dl>
              <div className="mt-6 flex flex-wrap gap-3" data-cta="home-access">
                <a
                  href={SHOP_INFO.googleMapRouteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center bg-brown-500 text-cream-50 px-6 py-3 text-xs tracking-widest hover:bg-brown-600"
                >
                  道順を見る（Googleマップ）
                </a>
                <Link
                  href="/access"
                  className="inline-flex items-center justify-center border border-brown-400 text-brown-600 px-6 py-3 text-xs tracking-widest hover:bg-cream-50"
                >
                  アクセスの詳しい案内
                </Link>
              </div>
            </div>
            <div className="aspect-video w-full bg-sand-200">
              <iframe
                src={SHOP_INFO.googleMapEmbedUrl}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="もみほぐし・MARISA 君津店の地図"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="py-20 lg:py-28 bg-cream-50" id="faq">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="FAQ" ja="よくある質問" centered />
          <div className="mt-10 divide-y divide-sand-200 border-y border-sand-200">
            {HOME_FAQ.map((f) => (
              <details key={f.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-stone-800">
                  <span className="font-medium tracking-wide">{f.q}</span>
                  <span aria-hidden="true" className="text-brown-500 transition-transform group-open:rotate-45 text-xl leading-none">
                    ＋
                  </span>
                </summary>
                <p className="mt-3 text-sm text-stone-700 leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
          <div className="mt-6 text-center">
            <Link href="/faq" className="text-sm text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500">
              よくある質問をすべて見る
            </Link>
          </div>
        </div>
      </section>

      {/* ===== Scene & Area ===== */}
      <section className="py-20 lg:py-28 bg-cream-100">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Scene & Area" ja="ご利用シーン・近隣エリアから" />
          <div className="mt-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {[
              { label: '仕事帰りに', href: '/scene/after-work', sub: `最終受付 ${SHOP_INFO.lastOrder}` },
              { label: '当日予約で', href: '/scene/same-day', sub: '空き状況の見方' },
              { label: '車で', href: '/scene/parking', sub: '無料駐車場' },
              { label: 'ペア・ご家族で', href: '/scene/pair', sub: `ベッド${SHOP_INFO.beds}台` },
              { label: '男性の方', href: '/scene/men', sub: 'メンズの方も' },
              { label: '木更津方面から', href: '/area/kisarazu', sub: `車で${DRIVE_FROM.kisarazuStation.minutes}` },
              { label: '富津方面から', href: '/area/futtsu', sub: `青堀駅から${DRIVE_FROM.aoboriStation.minutes}` },
              { label: '袖ケ浦方面から', href: '/area/sodegaura', sub: `車で${DRIVE_FROM.sodegauraStation.minutes}` },
              { label: '夜遅くに', href: '/scene/night', sub: '0時まで営業' },
              { label: 'すべてのシーン', href: '/scene', sub: '一覧' },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group border border-sand-200 bg-cream-50 p-5 text-center hover:border-brown-300 transition-colors"
              >
                <p className="text-sm font-medium text-stone-800 mb-1 tracking-wide group-hover:text-brown-500">{item.label}</p>
                <p className="text-[11px] text-stone-600 tracking-wide">{item.sub}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Guide ===== */}
      <section className="py-20 lg:py-28 bg-cream-50">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Guide" ja="もみほぐしガイド" lead="はじめての方も、通っている方も。選び方や、受けたあとのことをまとめています。" />
          <div className="mt-10 grid grid-cols-2 md:grid-cols-3 gap-3">
            {[
              { label: 'もみほぐしとは', href: '/guide/what-is-momihogushi' },
              { label: 'コースの選び方', href: '/guide/course-selection' },
              { label: 'ドライヘッドスパ（ヘッドケア）とは', href: '/guide/head-care' },
              { label: '足つぼ・リフレクソロジーとは', href: '/guide/foot-reflexology' },
              { label: '通う間隔の考え方', href: '/guide/frequency' },
              { label: '施術のあとの過ごし方', href: '/guide/after-care' },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group border border-sand-200 bg-cream-100 p-5 text-center hover:border-brown-300 transition-colors"
              >
                <p className="text-sm font-medium text-stone-800 tracking-wide group-hover:text-brown-500">{item.label}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Blog latest ===== */}
      <section className="py-20 lg:py-28 bg-sand-100">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="flex items-end justify-between mb-10 gap-4">
            <SectionHeader en="Blog" ja="ブログ新着" />
            <Link
              href="/blog"
              className="text-xs tracking-widest text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500 shrink-0"
            >
              すべての記事を見る →
            </Link>
          </div>
          {latestPosts.length === 0 ? (
            <div className="border border-sand-200 bg-cream-50 p-8 text-center text-stone-600 text-sm">記事は順次更新予定です。</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {latestPosts.map((post) => (
                <Link
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  className="group border border-sand-200 bg-cream-50 hover:border-brown-300 transition-colors"
                >
                  <div className="bg-sand-200 aspect-video flex items-center justify-center">
                    <span className="font-en text-xs tracking-widest text-stone-600 uppercase">{CATEGORY_NAMES[post.category] || 'Blog'}</span>
                  </div>
                  <div className="p-5">
                    <span className="text-[11px] text-stone-600 tracking-wide">{formatDate(post.date)}</span>
                    <p className="mt-2 text-sm font-medium text-stone-800 leading-snug tracking-wide group-hover:text-brown-500 transition-colors line-clamp-3">
                      {post.title}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <BookingPanel cta="home-bottom" />
    </>
  )
}
