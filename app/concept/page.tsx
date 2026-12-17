import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import Breadcrumb from '@/components/ui/Breadcrumb'
import SectionHeader from '@/components/ui/SectionHeader'
import ReviewSummary from '@/components/sections/ReviewSummary'
import BookingPanel from '@/components/sections/BookingPanel'
import { SHOP_INFO } from '@/lib/constants'
import { courseById, yen, NOMINATION_FEE } from '@/data/menu'

/*
 * こだわり（2026-12-16 に書き直し。文章の決まりは docs/content-rules.md）。
 * - 結果をうたわず、毎回していること（ご希望をうかがう・強さをその場で合わせる・指名・夜も同じ流れ）と、お店の考えを書く
 * - 店の事実は lib/constants.ts（SHOP_INFO）・data/menu.ts（時間・指名料）から読む。口コミは ReviewSummary（件数・平均・出どころ・日付）だけ
 * - 外したもの：オーナー・スタッフのメッセージ（作った言葉・確かめられない経歴）、衛生の手順・照明・音楽・香りの説明、
 *   直書きの料金、定休日の書き方、地域の暮らしの決めつけ、FAQ（よくある質問は /faq に集める）
 */

const TITLE = 'もみほぐしのこだわり・お店の考え方｜MARISA 君津店'
const DESCRIPTION = `受付でほぐしたい部位と強さの好みをうかがい、強さは施術中もその場で調整します。指名もできます（女性スタッフ在籍）。営業${SHOP_INFO.openTime}〜${SHOP_INFO.closeTime}・最終受付${SHOP_INFO.lastOrder}・当日予約OK。君津市杢師のもみほぐしサロンです。`

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ['もみほぐし こだわり', '君津 リラクゼーションサロン', '君津 もみほぐし 指名', '君津 もみほぐし 女性スタッフ'],
  openGraph: {
    siteName: SHOP_INFO.name,
    title: TITLE,
    description: DESCRIPTION,
    url: '/concept',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
    locale: 'ja_JP',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: '/concept' },
}

const shortest = courseById('body-45')
const longest = courseById('body-120')

type Practice = { no: string; en: string; title: string; body: string[]; link?: { href: string; label: string } }

// 毎回していること（結果ではなく、受付から施術までの決まった流れ）
const PRACTICES: Practice[] = [
  {
    no: '01',
    en: 'Listening',
    title: 'はじめに、ご希望をうかがいます',
    body: [
      '受付で、ほぐしてほしい部位と強さの好みをうかがいます。',
      '触れてほしくないところがあれば、そのときにお知らせください。',
      '同じコースでも、その日のご希望に合わせて組み立てます。',
    ],
  },
  {
    no: '02',
    en: 'Pressure',
    title: '強さは、その場で合わせます',
    body: [
      '心地よい強さは、人によっても日によっても違います。',
      '施術の途中でも「もう少し弱く」「そこを長めに」とお声がけください。',
      '我慢しながら受ける時間にしないことを、大切にしています。',
    ],
  },
  {
    no: '03',
    en: 'Course',
    title: '時間と組み合わせを選べます',
    body: [
      `もみほぐしは${shortest.minutes}分から${longest.minutes}分まで、時間で選べます。`,
      '頭のケア（ドライヘッドスパ）や足つぼを組み合わせたセットもあります。',
      '迷ったときは、受付でご相談ください。',
    ],
    link: { href: '/menu', label: 'メニュー・料金を見る' },
  },
  {
    no: '04',
    en: 'Staff',
    title: '指名も、おまかせも',
    body: [
      `気に入ったスタッフを指名できます（指名料${yen(NOMINATION_FEE)}）。`,
      '女性スタッフも在籍しています。',
      '指名がなくても、受付でうかがったご希望をもとに施術します。',
    ],
    link: { href: '/staff', label: 'スタッフ紹介を見る' },
  },
  {
    no: '05',
    en: 'Night',
    title: '夜の時間も、同じように丁寧に',
    body: [
      `営業は${SHOP_INFO.hours}です。`,
      '遅い時間のご来店も、ご希望をうかがうところから同じ流れでご案内します。',
      '当日のご予約も受け付けています。',
    ],
    link: { href: '/scene/night', label: '夜のご利用について' },
  },
]

// 選ぶ理由（公式WEB予約の店舗欄・ホットペッパービューティーの掲載で確かめた事実だけ）
const REASONS = [
  {
    head: `${SHOP_INFO.openTime}–${SHOP_INFO.closeTime}`,
    label: '夜0時まで営業',
    desc: `最終受付は${SHOP_INFO.lastOrder}です。仕事のあとの時間にも寄れます。`,
  },
  {
    head: 'Same Day',
    label: '当日のご予約OK',
    desc: '空き状況は、公式WEB予約の画面で確かめられます。お電話でもどうぞ。',
  },
  {
    head: 'Free Parking',
    label: '無料駐車場',
    desc: '店舗前と店舗裏にあります（店舗裏は4台）。車でそのままお越しください。',
  },
  {
    head: `${SHOP_INFO.beds} Beds`,
    label: '2名以上でも',
    desc: `ベッドが${SHOP_INFO.beds}台。ご家族やご友人と一緒に受けられます（ペアのご予約は、事前にお電話で確認を）。`,
  },
  {
    head: 'Staff',
    label: '女性スタッフ在籍・指名OK',
    desc: `指名料は${yen(NOMINATION_FEE)}です。指名なしでも、もちろん受けられます。`,
  },
  {
    head: 'Acupuncture',
    label: '鍼灸・美容鍼も',
    desc: '国家資格（はり師・きゅう師）を持つスタッフが担当します。ご予約は公式WEB予約・お電話のみです。',
  },
]

const RELATED = [
  { href: '/salon', label: '店内・設備', sub: 'Salon' },
  { href: '/staff', label: 'スタッフ紹介', sub: 'Staff' },
  { href: '/first', label: '初めての方へ', sub: 'First Visit' },
  { href: '/menu', label: 'メニュー・料金', sub: 'Menu' },
]

const linkClass = 'text-sm text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500'

export default function ConceptPage() {
  return (
    <>
      {/* ===== Header ===== */}
      <div className="bg-sand-100 pt-24 pb-12 lg:pt-32 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: 'お店について', href: '/salon' }, { label: 'こだわり' }]} />
          <div className="mt-4 max-w-3xl">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">Our Concept</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide leading-snug text-stone-800">
              毎日がんばる体に、丁寧に向き合う場所
              <span className="block mt-3 text-base lg:text-lg text-brown-600">もみほぐしのこだわりと、お店の考え方</span>
            </h1>
            <p className="mt-5 text-stone-700 text-sm leading-loose">
              君津市杢師の、もみほぐし・リラクゼーションサロンです。
              ご希望をうかがい、強さはその場で合わせる。その当たり前を、毎回丁寧に続けています。
            </p>
          </div>
        </div>
      </div>

      {/* ===== Story ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-6xl mx-auto px-5 lg:px-8 grid gap-10 lg:grid-cols-2 lg:gap-16 items-center">
          <div>
            <SectionHeader en="Our Story" ja="思い立った日に、寄れるお店に" />
            <div className="mt-6 space-y-4 text-sm text-stone-700 leading-loose">
              <p>もみほぐしは、特別な日のためだけのものではない。私たちは、そう考えています。</p>
              <p>仕事のあと。運転の多かった日。家のことがひと段落した夜。</p>
              <p>思い立ったときに、自分をいたわる時間を持てる。そんなお店でありたいと思っています。</p>
              <p>
                最終受付を{SHOP_INFO.lastOrder}にしているのも、当日のご予約を受けているのも、そのためです。
                無料の駐車場と着替えをご用意しているのも、同じ理由からです。
              </p>
              <p>来てくださる方が、ほっとひと息つけるように。そのひとときを、毎回丁寧にご用意します。</p>
            </div>
            <p className="mt-6">
              <Link href="/salon" className={linkClass}>
                店内・設備を見る →
              </Link>
            </p>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-sand-200">
            <Image
              src="/LINE_ALBUM_もみほぐしMARISA_260615_4.jpg"
              alt="ドライフラワーを飾ったカウンターと、明かりのついた壁の飾り棚"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 560px"
            />
          </div>
        </div>
      </section>

      {/* ===== Every Visit（毎回していること） ===== */}
      <section className="py-16 lg:py-24 bg-cream-100">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="Every Visit"
            ja="毎回、大切にしている5つのこと"
            lead="特別なことではありません。ご来店のたびに、同じように続けていることです。"
            centered
          />
          <ol className="mt-12 space-y-6 lg:space-y-8">
            {PRACTICES.map((p) => (
              <li key={p.no} className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-cream-50 border border-sand-200 p-7 lg:p-10">
                <div className="lg:col-span-4">
                  <p className="font-en text-5xl font-light text-brown-500 mb-2 leading-none">{p.no}</p>
                  <p className="font-en text-xs tracking-widest uppercase text-stone-600 mb-3">{p.en}</p>
                  <h3 className="text-xl font-light tracking-wide text-stone-800 leading-snug">{p.title}</h3>
                </div>
                <div className="lg:col-span-8">
                  <div className="space-y-2 text-sm text-stone-700 leading-loose">
                    {p.body.map((line) => (
                      <p key={line}>{line}</p>
                    ))}
                  </div>
                  {p.link && (
                    <p className="mt-4">
                      <Link href={p.link.href} className={linkClass}>
                        {p.link.label} →
                      </Link>
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ===== Reasons ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="Reasons to Choose"
            ja="お店を選ぶ6つの理由"
            lead="夜の時間、駐車場、ベッドの数。通いやすさにかかわることをまとめました。"
            centered
          />
          <ul className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {REASONS.map((r) => (
              <li key={r.label} className="bg-cream-50 border border-sand-200 p-7">
                <p className="font-en text-lg font-light text-brown-500 tracking-wider mb-2">{r.head}</p>
                <h3 className="text-base font-medium text-stone-800 mb-2 tracking-wide">{r.label}</h3>
                <p className="text-sm text-stone-700 leading-relaxed">{r.desc}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ===== Reviews（件数・平均・出どころ・日付だけ） ===== */}
      <section className="py-16 lg:py-24 bg-cream-100">
        <div className="max-w-4xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Reviews" ja="ホットペッパービューティーの口コミ" centered />
          <div className="mt-10">
            <ReviewSummary />
          </div>
        </div>
      </section>

      {/* ===== About Our Care ===== */}
      <section className="py-16 lg:py-20 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="About Our Care" ja="施術について" />
          <div className="mt-6 space-y-3 text-sm text-stone-700 leading-loose">
            <p>もみほぐし・ヘッドケア・足つぼは、リラクゼーションのための施術です。</p>
            <p>どこを、どのくらいの時間、どんな強さでほぐすか。ご希望に合わせて組み立てます。</p>
            <p>痛み・しびれ・発熱など体調に不安があるときは、医療機関にご相談ください。</p>
            <p>妊娠中の方、おけがのある方、咳やくしゃみが続く方は、お断りする場合があります。</p>
          </div>
          <p className="mt-6">
            <Link href="/first" className={linkClass}>
              初めての方へ（ご来店の流れ） →
            </Link>
          </p>
        </div>
      </section>

      {/* ===== Related ===== */}
      <section className="py-12 bg-cream-100">
        <div className="max-w-4xl mx-auto px-5 lg:px-8">
          <p className="font-en text-xs tracking-widest text-stone-600 uppercase mb-6">Related Pages</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {RELATED.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="border border-sand-200 p-5 bg-cream-50 hover:border-brown-300 transition-colors"
              >
                <p className="font-en text-[11px] tracking-widest text-brown-500 mb-1">{item.sub}</p>
                <p className="text-sm font-medium text-stone-800 tracking-wide">{item.label} →</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <BookingPanel cta="concept-bottom" />
    </>
  )
}
