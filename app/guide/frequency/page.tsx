import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import Breadcrumb from '@/components/ui/Breadcrumb'
import SectionHeader from '@/components/ui/SectionHeader'
import ReserveButton from '@/components/ui/ReserveButton'
import BookingPanel from '@/components/sections/BookingPanel'
import JsonLd from '@/components/seo/JsonLd'
import { faqSchema } from '@/lib/schema'
import { HPB_URL, PHONE, PHONE_TEL, SHOP_INFO } from '@/lib/constants'
import { NOMINATION_FEE, courseById, coursesBy, yen } from '@/data/menu'

/*
 * 通う間隔の考え方（2026-12-16 に作り直し）。
 * 「週1回」「月2回」などの目安や、続けると体が変わるといった話は書かない（裏付けが無い）。
 * 予定とご予算で選ぶこと・続けて予約する方法・指名料（NOMINATION_FEE。ホットペッパービューティーの掲載）だけ。
 * 回数券・定額の割引は事実が分からないので書かない（docs/content-rules.md 1章）
 */

const PATH = '/guide/frequency'
const TITLE = '通う間隔の考え方｜MARISA 君津店'
const DESCRIPTION = `もみほぐしに通う間隔に決まりはありません。ご予定とご予算に合わせた選び方、公式WEB予約・ホットペッパービューティーでの続けての予約、担当者の指名（指名料${yen(NOMINATION_FEE)}）についてまとめました。`

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ['もみほぐし 頻度', 'もみほぐし 通う 間隔', 'もみほぐし 定期的', 'もみほぐし 指名'],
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

const BODY = coursesBy('body')
const PERK_NOTE = courseById('body-70').condition

const faqs = [
  {
    q: '毎週通っても大丈夫ですか？',
    a: '通う間隔に決まりはありません。ご予定とご予算に合わせてお決めください。前回のあとにだるさが残ったときは、強さや時間を調整しますので、スタッフにお伝えください。',
  },
  {
    q: '来るたびに、違うコースを選んでもいいですか？',
    a: 'はい。その日の予定に合わせて、45分の日と100分の日を使い分けることもできます。ご予約のときに、その日のコースをお選びください。',
  },
  {
    q: '前回と同じスタッフに、また担当してもらえますか？',
    a: `ご予約のときに、担当者を指名していただけます。公式WEB予約では、日時を選ぶ画面で担当者を選べます。指名料は${yen(NOMINATION_FEE)}です（ホットペッパービューティーの掲載）。前回の強さや部位の好みも、始める前にお伝えください。`,
  },
  {
    q: '次の予約は、いつ取ればいいですか？',
    a: '決まりはありません。来たい日が決まったら、公式WEB予約の画面で空き状況を確かめてご予約ください。当日のご予約も受け付けています。',
  },
]

const related = [
  { href: '/guide/course-selection', label: 'コースの選び方', note: '時間・部位・セットで選ぶ' },
  { href: '/guide/after-care', label: '施術のあとの過ごし方', note: '当日と翌日のこと' },
  { href: '/staff', label: 'スタッフ', note: '担当するスタッフの紹介' },
  { href: '/reservation', label: 'ご予約の方法', note: '公式WEB予約・電話・ホットペッパービューティー' },
  { href: '/scene/after-work', label: '仕事帰りのご利用', note: '帰り道に寄るときのこと' },
  { href: '/scene/holiday', label: '休日のご利用', note: '時間に余裕のある日に' },
]

export default function GuideFrequencyPage() {
  return (
    <>
      <JsonLd data={faqSchema(faqs)} />

      {/* ===== ページの見出し ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: 'ガイド', href: '/guide' }, { label: '通う間隔の考え方' }]} />
          <div className="mt-4">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">Guide</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800 leading-snug">通う間隔の考え方</h1>
            <p className="mt-4 text-stone-700 text-sm leading-loose max-w-2xl">
              もみほぐしに、何週間おきに通えばいいという決まりはありません。ご予定とご予算に合わせて、続けやすい通い方を選ぶための考え方をまとめました。
            </p>
          </div>
        </div>
      </div>

      {/* ===== 決まりはありません ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="No Fixed Rule" ja="間隔に、決まった目安はありません" />
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p>何週間おきに通うといい、という決まった目安はありません。</p>
            <p>続けて通うことで体がどう変わるか、といったお約束もしていません。</p>
            <p className="border-l-2 border-brown-300 pl-4 text-stone-800">
              来たいと思ったときに、来られる日を選んでください。ご予定とご予算で決めていただいて大丈夫です。
            </p>
          </div>
        </div>
      </section>

      {/* ===== 予定とご予算 ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Schedule & Budget" ja="ご予定とご予算から考える" />
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p>営業は{SHOP_INFO.hours}です。仕事帰りに寄るなら平日の夜、ゆっくり過ごすなら休日、と決めておくと予約しやすくなります。</p>
            <p>予約の枠は、お着替えやご相談を含めて、コースの時間より長めです。1回の料金は、コースの長さで変わります。</p>
          </div>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[440px] text-sm border-collapse">
              <caption className="sr-only">もみほぐしのコースごとの、予約の枠と1回の料金</caption>
              <thead>
                <tr className="bg-stone-800 text-cream-50 text-xs">
                  <th scope="col" className="p-3 text-left font-medium tracking-wide">コース</th>
                  <th scope="col" className="p-3 text-right font-medium tracking-wide">予約の枠（目安）</th>
                  <th scope="col" className="p-3 text-right font-medium tracking-wide">1回の料金（税込）</th>
                </tr>
              </thead>
              <tbody>
                {BODY.map((c) => (
                  <tr key={c.id} className="border-b border-sand-200 bg-cream-50">
                    <th scope="row" className="p-3 text-left font-normal text-stone-800">
                      {c.name}
                      {c.perk && <span className="text-brown-600">※</span>}
                    </th>
                    <td className="p-3 text-right text-stone-700 whitespace-nowrap">約{c.slotMinutes}分</td>
                    <td className="p-3 text-right text-brown-600 whitespace-nowrap">{yen(c.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-stone-600 leading-relaxed">※{PERK_NOTE}</p>
          <div className="mt-6 space-y-4 text-sm text-stone-700 leading-loose">
            <p>長いコースをときどき受ける、短いコースを回数多く受ける、など組み合わせは自由です。</p>
            <p>
              セットや単体のコースは、
              <Link href="/guide/course-selection" className="text-brown-600 underline underline-offset-2">
                コースの選び方
              </Link>
              の比較表でご覧いただけます。
            </p>
          </div>
        </div>
      </section>

      {/* ===== 続けて予約する方法 ===== */}
      <section className="py-16 lg:py-24 bg-cream-50">
        <div className="max-w-5xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Booking" ja="続けて予約する方法" />
          <div className="mt-10 grid gap-10 md:grid-cols-[1fr_320px] md:items-start">
            <div>
              <div className="space-y-4 text-sm text-stone-700 leading-loose">
                <p>公式WEB予約では、メニューを選んだあとの画面で、日時と担当者を選べます。空き状況も、その画面で確かめられます。</p>
                <p>ホットペッパービューティーからもご予約いただけます。クーポンの条件は、クーポンごとに異なります。</p>
                <p>
                  お電話でのご予約は
                  <a href={PHONE_TEL} className="text-brown-600 underline underline-offset-2">
                    {PHONE}
                  </a>
                  です。
                </p>
                <p>次に来る日の目安をカレンダーに入れておくと、予約を忘れにくくなります。</p>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <ReserveButton cta="guide-frequency-official" />
                <ReserveButton href={HPB_URL} label="ホットペッパービューティーで予約" variant="outline" cta="guide-frequency-hpb" />
              </div>
            </div>
            <figure className="max-w-sm mx-auto md:max-w-none">
              <Image
                src="/LINE_ALBUM_もみほぐしMARISA_260615_2.jpg"
                alt="店内のようす。木の扉の入口と、カーテンで仕切られた施術スペース"
                width={2048}
                height={1365}
                sizes="(min-width: 768px) 320px, 100vw"
                className="w-full h-auto"
              />
              <figcaption className="mt-2 text-xs text-stone-600">入口から見た店内</figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* ===== 指名 ===== */}
      <section className="py-16 lg:py-20 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Nomination" ja="同じスタッフに担当してほしいとき" />
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p>担当者を指名するときは、指名料{yen(NOMINATION_FEE)}がかかります（ホットペッパービューティーの掲載）。</p>
            <p>公式WEB予約では、日時を選ぶ画面で担当者を選べます。</p>
            <p>
              スタッフの紹介は、
              <Link href="/staff" className="text-brown-600 underline underline-offset-2">
                スタッフのページ
              </Link>
              をご覧ください。
            </p>
          </div>
        </div>
      </section>

      {/* ===== 次に生かす ===== */}
      <section className="py-16 lg:py-20 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Next Visit" ja="前回のことを、次に生かす" />
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p>強さや、ほぐしてほしい部位の好みは、来るたびにお伝えください。</p>
            <p>前回のあとにだるさを感じたときも、お知らせいただければ、強さや時間を調整します。</p>
            <p>
              施術のあとのことは、
              <Link href="/guide/after-care" className="text-brown-600 underline underline-offset-2">
                施術のあとの過ごし方
              </Link>
              にまとめています。
            </p>
          </div>
        </div>
      </section>

      {/* ===== よくある質問 ===== */}
      <section className="py-16 lg:py-24 bg-sand-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="FAQ" ja="通い方のよくある質問" />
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

      <BookingPanel cta="guide-frequency-bottom" />
    </>
  )
}
