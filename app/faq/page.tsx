import type { Metadata } from 'next'
import Link from 'next/link'
import Breadcrumb from '@/components/ui/Breadcrumb'
import SectionHeader from '@/components/ui/SectionHeader'
import BookingPanel from '@/components/sections/BookingPanel'
import JsonLd from '@/components/seo/JsonLd'
import { faqSchema } from '@/lib/schema'
import { ACUPUNCTURE_SCHEDULE, DRIVE_FROM, LINE_URL, PHONE, SHOP_INFO } from '@/lib/constants'
import { NOMINATION_FEE, courseById, yen } from '@/data/menu'

/*
 * よくある質問（2026-12-16 に書き直し。もとは 75 問で、重複と確かめられない答え（LINE 予約・24時間受付・予約なしの来店・
 * 効果の説明・お客様の傾向など）が多かった）。
 * - 答えは lib/constants.ts・data/menu.ts と、ホットペッパービューティーの掲載（2026-12-16 に確認）だけから作る
 * - 構造化データ（FAQPage）は、このページに見えている質問と答えだけ
 * - 整体との比較・男性スタッフの質問は入れない（2026-07-05 のオーナーの指示）
 * - 「マッサージ」は、国家資格の名前「あん摩マッサージ指圧」として違いを説明するときだけ使う（docs/content-rules.md）
 */
const c = (id: string) => courseById(id)
// 時間の決まっている曜日だけ（「その他の曜日：ご相談ください」は、文のあとの「ほかの曜日は…」で言う）
const scheduleText = ACUPUNCTURE_SCHEDULE.filter((s) => s.time.includes('〜'))
  .map((s) => `${s.day.replace('曜日', '')} ${s.time}`)
  .join('・')

type QA = { q: string; a: string; link?: { label: string; href: string } }
type Category = { id: string; title: string; items: QA[] }

const CATEGORIES: Category[] = [
  {
    id: 'reservation',
    title: 'ご予約・営業時間',
    items: [
      {
        q: '何時まで営業していますか？',
        a: `営業は${SHOP_INFO.hours}です。仕事帰りや、夜遅い時間にも立ち寄れます。`,
        link: { label: '夜遅くに来たい方へ', href: '/scene/night' },
      },
      {
        q: '当日でも予約できますか？',
        a: '空いていれば、当日もご予約いただけます。空き状況は、公式WEB予約でメニューを選んだあとの日時の画面か、お電話でご確認ください。',
        link: { label: '当日予約したい方へ', href: '/scene/same-day' },
      },
      {
        q: '予約はどこからできますか？',
        a: `公式WEB予約・ホットペッパービューティー・お電話（${PHONE}）の3つです。鍼灸・美容鍼は、公式WEB予約とお電話のみです。${LINE_URL ? '' : 'LINE での予約は、いまは受け付けていません。'}`,
        link: { label: 'ご予約の方法', href: '/reservation' },
      },
      {
        q: '予約しないで行っても大丈夫ですか？',
        a: '施術中は受付ができないことがあるため、来る前に公式WEB予約かお電話で空きをご確認ください。',
      },
      {
        q: '定休日はありますか？',
        a: '曜日で決まった定休日はありません。年末年始の営業日は、予約ページのカレンダーでご確認ください。',
      },
      {
        q: '予約の変更やキャンセルはどうすればいいですか？',
        a: '予定が変わったときは、わかった時点で、予約したサイトの手順かお電話でご連絡ください。',
      },
      {
        q: '遅れそうなときはどうすればいいですか？',
        a: `わかった時点で、お電話（${PHONE}）でご連絡ください。`,
      },
    ],
  },
  {
    id: 'price',
    title: 'メニュー・料金',
    items: [
      {
        q: 'はじめてです。どのコースを選べばいいですか？',
        a: `迷ったら、もみほぐし計70分（60分＋10分・${yen(c('body-70').price)}）がおすすめです。短めにしたいときは45分（${yen(c('body-45').price)}）、頭もほぐしたい日はヘッドセット60分（${yen(c('headset-60').price)}）があります。`,
        link: { label: 'コースの選び方', href: '/guide/course-selection' },
      },
      {
        q: '「60分＋10分（計70分）」とは何ですか？',
        a: `もみほぐし60分に、お好きな部位を10分足した合計70分のコースです（${yen(c('body-70').price)}）。この料金は、公式WEB予約の「ご予約特典」か、ホットペッパービューティーの対象のクーポンでご予約いただいたときの料金です。90分＋10分（計100分・${yen(c('body-100').price)}）もあります。`,
      },
      {
        q: 'もみほぐしの料金はいくらですか？',
        a: `45分${yen(c('body-45').price)}、計70分${yen(c('body-70').price)}、計100分${yen(c('body-100').price)}、120分${yen(c('body-120').price)}です（税込）。`,
        link: { label: 'メニュー・料金一覧', href: '/menu' },
      },
      {
        q: 'ヘッドケアと、もみほぐしを一緒に受けられますか？',
        a: `はい。「ヘッドセット」がもみほぐしとヘッドケアのセットです。60分${yen(c('headset-60').price)}・90分${yen(c('headset-90').price)}・120分${yen(c('headset-120').price)}で、どれもヘッドケアは15分です。`,
        link: { label: 'セットコース', href: '/menu/set' },
      },
      {
        q: 'ドライヘッドスパはありますか？',
        a: `髪を濡らさずに頭をほぐす「ヘッドケア」があります。単体では15分${yen(c('head-15').price)}・30分${yen(c('head-30').price)}です。`,
        link: { label: 'ヘッドケア（ドライヘッドスパ）', href: '/menu/head' },
      },
      {
        q: '足つぼだけでも受けられますか？',
        a: `はい。足つぼは30分${yen(c('foot-30').price)}・60分${yen(c('foot-60').price)}です。もみほぐしと組み合わせた「足つぼセット」（60分${yen(c('footset-60').price)}から）もあります。`,
        link: { label: '足つぼ・リフレクソロジー', href: '/menu/foot' },
      },
      {
        q: 'クーポンや特典はありますか？',
        a: '公式WEB予約の「ご予約特典」と、ホットペッパービューティーのクーポン（2回目以降の方向けのものもあります）があります。条件は、それぞれの予約ページでご確認ください。',
      },
      {
        q: '指名料はかかりますか？',
        a: `スタッフを指名するときは、指名料${yen(NOMINATION_FEE)}がかかります。指名しないときは、その時間に出勤しているスタッフが担当します。`,
        link: { label: 'スタッフ紹介', href: '/staff' },
      },
      {
        q: '支払いには何が使えますか？',
        a: `${SHOP_INFO.payment.join('・')}が使えます。`,
      },
    ],
  },
  {
    id: 'visit',
    title: 'ご来店・当日のこと',
    items: [
      {
        q: '服装はどうすればいいですか？',
        a: 'お着替えをご用意しているので、仕事帰りの服のままで大丈夫です。',
        link: { label: '初めての方へ', href: '/first' },
      },
      {
        q: '力加減は伝えられますか？',
        a: 'はい。はじめに好みをうかがい、途中でも「もう少し弱く・強く」といつでも変えられます。',
      },
      {
        q: '話さずに過ごしてもいいですか？眠ってしまっても大丈夫ですか？',
        a: 'どちらも大丈夫です。力加減と、ほぐしてほしいところだけお伝えいただければ、あとは静かにお過ごしください。',
      },
      {
        q: '受けられないことはありますか？',
        a: '妊娠中の方、おけがのある方、咳・くしゃみが続いている方は、お断りする場合があります。体調に不安があるときは、ご予約の前にお電話でご相談ください。',
      },
      {
        q: '終わったあと、すぐに車を運転しても大丈夫ですか？',
        a: 'ドリンクをご用意しているので、少しお休みいただいてからご出発ください。ほぐしたあとの過ごし方はガイドにまとめています。',
        link: { label: 'ほぐしたあとの過ごし方', href: '/guide/after-care' },
      },
    ],
  },
  {
    id: 'who',
    title: '男性・女性・ペアでのご利用',
    items: [
      {
        q: '男性でも利用できますか？',
        a: 'はい、男性の方もご利用いただけます。お着替えをご用意しているので、仕事帰りのスーツのままでも大丈夫です。',
        link: { label: '男性の方へ', href: '/scene/men' },
      },
      {
        q: '女性ひとりでも行きやすいですか？',
        a: '女性スタッフが在籍しています。ほぐしてほしいところや力加減は、はじめにうかがいます。',
        link: { label: '女性の方へ', href: '/scene/ladies' },
      },
      {
        q: '夫婦やペアで、同じ時間に受けられますか？',
        a: `ベッドは${SHOP_INFO.beds}台です。2名以上で同じ時間をご希望のときは、ご予約の前に確認のお電話（${PHONE}）をお願いします。`,
        link: { label: 'ペア・ご夫婦・ご家族で', href: '/scene/pair' },
      },
    ],
  },
  {
    id: 'access',
    title: '駐車場・アクセス',
    items: [
      {
        q: '駐車場はありますか？',
        a: `無料の駐車場があります。${SHOP_INFO.parkingDetail}`,
        link: { label: 'アクセス・駐車場', href: '/access' },
      },
      {
        q: '場所はどこですか？',
        a: `${SHOP_INFO.address}です。${SHOP_INFO.station}、${SHOP_INFO.interchange}です。`,
      },
      {
        q: '電車やバスでも行けますか？',
        a: `君津駅からは約${DRIVE_FROM.kimitsuStation.km}kmあるため、タクシーかバスが便利です。バスの場合は、${SHOP_INFO.bus}です。`,
      },
      {
        q: '木更津・富津・袖ケ浦からはどのくらいかかりますか？',
        a: `車で、木更津駅から${DRIVE_FROM.kisarazuStation.minutes}、富津市役所から${DRIVE_FROM.futtsuCityHall.minutes}、袖ケ浦駅から${DRIVE_FROM.sodegauraStation.minutes}が目安です（道路の混み具合で前後します）。`,
        link: { label: '近隣エリアからのご来店', href: '/area' },
      },
    ],
  },
  {
    id: 'acupuncture',
    title: '鍼灸・美容鍼',
    items: [
      {
        q: '鍼灸や美容鍼は、誰が担当しますか？',
        a: '国家資格（はり師・きゅう師）を持つスタッフ「なお」が担当します。ほかのスタッフは鍼を行いません。',
        link: { label: '鍼灸メニュー', href: '/menu/acupuncture' },
      },
      {
        q: '鍼灸はいつ受けられますか？',
        a: `担当するスタッフの出勤日に合わせて、${scheduleText}が中心です。ほかの曜日は、お電話でご相談ください。`,
      },
      {
        q: '鍼灸や美容鍼は、ホットペッパービューティーから予約できますか？',
        a: `ホットペッパービューティーには載せていません。公式WEB予約か、お電話（${PHONE}）でご予約ください。`,
      },
      {
        q: '鍼は痛いですか？',
        a: '鍼を刺すときにチクッと感じる方もいれば、ほとんど気にならない方もいます。感じ方には個人差があるので、不安なことは受ける前に担当者にお伝えください。',
      },
      {
        q: '鍼を受けたあとに、気をつけることはありますか？',
        a: '鍼を行ったところに内出血（青あざ）が出たり、だるさを感じたりすることがあります。お顔の美容鍼は、大切な予定の直前を避けてください。',
        link: { label: '美容鍼（美顔鍼）', href: '/menu/beauty-acupuncture' },
      },
    ],
  },
  {
    id: 'about',
    title: 'もみほぐしについて',
    items: [
      {
        q: 'もみほぐしとは、どんなものですか？',
        a: '手で体をほぐす、リラクゼーションのメニューです。医療ではなく、くつろぐための時間としてご利用ください。体の不調が続くときは、医療機関にご相談ください。',
        link: { label: 'もみほぐしとは', href: '/guide/what-is-momihogushi' },
      },
      {
        q: 'もみほぐしと「あん摩マッサージ指圧」は違うのですか？',
        a: '「あん摩マッサージ指圧」は、国家資格（あん摩マッサージ指圧師）を持つ人だけが行えるものです。当店のもみほぐしはリラクゼーションとして体をほぐすもので、あん摩マッサージ指圧ではありません。',
      },
      {
        q: 'どのくらいの間隔で通えばいいですか？',
        a: '決まりはありません。ご自分の予定や、ほぐしたいと感じるタイミングに合わせてお越しください。',
        link: { label: '通うペースの考え方', href: '/guide/frequency' },
      },
    ],
  },
]

const ALL = CATEGORIES.flatMap((cat) => cat.items)

/**
 * 構造化データ（FAQPage）は、同じ質問をサイトの中で1か所だけにする（Google の構造化データの決まり。2026-12-16）。
 * 次の質問は、より詳しいページ（右）で構造化データにしているので、/faq では見せるだけにする。
 * 本番前の巡回の検査（ページをまたいだ FAQPage の重なり）で確かめる
 */
const MARKED_UP_ELSEWHERE: Record<string, string> = {
  '当日でも予約できますか？': '/reservation',
  '予約の変更やキャンセルはどうすればいいですか？': '/reservation',
  'クーポンや特典はありますか？': '/reservation',
  '指名料はかかりますか？': '/menu',
  '予約しないで行っても大丈夫ですか？': '/first',
  '服装はどうすればいいですか？': '/first',
  '力加減は伝えられますか？': '/first',
  '受けられないことはありますか？': '/first',
  '男性でも利用できますか？': '/first',
  // /access が「駐車場はありますか？料金はかかりますか？」を構造化データにしている（トップの FAQ は構造化データにしない。2026-12-16 レビューで / → /access）
  '駐車場はありますか？': '/access',
  '鍼は痛いですか？': '/menu/acupuncture',
}

export const metadata: Metadata = {
  title: 'よくある質問｜営業時間・当日予約・駐車場・料金｜MARISA 君津店',
  description: `もみほぐし・MARISA 君津店のよくある質問。営業時間（${SHOP_INFO.hours}）、当日予約、無料駐車場、料金、服装、ペアでの利用、鍼灸・美容鍼の予約方法にお答えします。`,
  keywords: ['君津 もみほぐし よくある質問', 'もみほぐし 質問', '君津 リラクゼーション よくある質問'],
  openGraph: {
    siteName: SHOP_INFO.name,
    title: 'よくある質問｜MARISA 君津店',
    description: '営業時間・当日予約・駐車場・料金・服装・ペア・鍼灸の予約方法など。',
    url: '/faq',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
    locale: 'ja_JP',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: '/faq' },
}

export default function FaqPage() {
  return (
    <>
      <JsonLd data={faqSchema(ALL.filter((x) => !(x.q in MARKED_UP_ELSEWHERE)))} />

      {/* ===== Header ===== */}
      <div className="bg-sand-100 pt-24 pb-12 lg:pt-32 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: 'よくある質問' }]} />
          <div className="mt-4 max-w-3xl">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">FAQ</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800">よくある質問</h1>
            <p className="mt-5 text-stone-700 text-sm leading-loose">
              営業時間、当日予約、駐車場、料金、服装など、お問い合わせの多い質問をまとめました。ここに無いことは、お電話（{PHONE}）でおたずねください。
            </p>
          </div>
        </div>
      </div>

      {/* ===== Category nav ===== */}
      <nav aria-label="質問の分類" className="bg-cream-100 border-b border-sand-200">
        <div className="max-w-3xl mx-auto px-5 lg:px-8 py-5">
          <ul className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <li key={cat.id}>
                <a
                  href={`#${cat.id}`}
                  className="inline-block text-xs text-stone-700 border border-sand-300 bg-cream-50 px-3 py-2 hover:border-brown-400 hover:text-brown-600"
                >
                  {cat.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* ===== Categories ===== */}
      <div className="py-16 lg:py-20 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8 space-y-16">
          {CATEGORIES.map((cat) => (
            <section key={cat.id} id={cat.id} aria-labelledby={`${cat.id}-title`} className="scroll-mt-24">
              <h2 id={`${cat.id}-title`} className="text-xl lg:text-2xl font-light tracking-wide text-stone-800">
                {cat.title}
              </h2>
              <dl className="mt-6 divide-y divide-sand-200 border-y border-sand-200">
                {cat.items.map((f) => (
                  <div key={f.q} className="py-5">
                    <dt className="font-medium text-stone-800">{f.q}</dt>
                    <dd className="mt-2 text-sm text-stone-700 leading-relaxed">
                      {f.a}
                      {f.link && (
                        <>
                          {' '}
                          <Link href={f.link.href} className="text-brown-600 underline underline-offset-2">
                            {f.link.label}
                          </Link>
                        </>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      </div>

      <section className="py-12 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="More" ja="ほかのご案内" />
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <Link href="/first" className="text-brown-600 border-b border-brown-300 pb-px">
              初めての方へ
            </Link>
            <Link href="/menu" className="text-brown-600 border-b border-brown-300 pb-px">
              メニュー・料金
            </Link>
            <Link href="/guide" className="text-brown-600 border-b border-brown-300 pb-px">
              もみほぐしのガイド
            </Link>
            <Link href="/access" className="text-brown-600 border-b border-brown-300 pb-px">
              アクセス・駐車場
            </Link>
          </div>
        </div>
      </section>

      <BookingPanel cta="faq-bottom" />
    </>
  )
}
