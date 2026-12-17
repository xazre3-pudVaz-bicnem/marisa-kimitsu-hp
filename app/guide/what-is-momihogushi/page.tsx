import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import Breadcrumb from '@/components/ui/Breadcrumb'
import SectionHeader from '@/components/ui/SectionHeader'
import CourseCards from '@/components/sections/CourseCards'
import BookingPanel from '@/components/sections/BookingPanel'
import JsonLd from '@/components/seo/JsonLd'
import { faqSchema } from '@/lib/schema'
import { ACUPUNCTURE_SCHEDULE, PHONE, PHONE_TEL, SHOP_INFO } from '@/lib/constants'

/*
 * もみほぐしとは（柱のガイド。2026-12-16 に作り直し）。/guide/benefits・/guide/vs-seitai・/guide/kimitsu-massage-guide の
 * 転送先（data/redirects.json）。
 * - 資格の名前「あん摩マッサージ指圧」を書いてよいのは、サイトでこのページ（と FAQ）だけ（docs/content-rules.md 2章の例外）。
 *   それ以外の「マ」で始まるあの言葉は使わない（lib/content-guard.ts の massage）
 * - 整体・整骨院は、中立の1文だけ（オーナーが FAQ から整体との比べ方を外したことがある。詳しく比べない・けなさない）
 * - 鍼灸の担当「なお」の資格（はり師・きゅう師）は、鍼灸の段落にだけ書く
 * - このページの「なお」はスタッフの名前。つなぎの言葉の「なお」はこのページで使わない（読み違えるため）
 */

const PATH = '/guide/what-is-momihogushi'
const TITLE = 'もみほぐしとは｜MARISA 君津店'
const DESCRIPTION =
  'もみほぐしは、手で全身をほぐすリラクゼーションの時間です。国家資格の施術や鍼灸との違い、医療ではないこと、受けられない場合、はじめての日の流れを、君津市杢師のMARISA 君津店がまとめました。'

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ['もみほぐし とは', 'もみほぐし 違い', 'もみほぐし 国家資格', 'もみほぐし 鍼灸 違い', 'リラクゼーション もみほぐし'],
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

const TOC = [
  { id: 'about', label: 'もみほぐしとは' },
  { id: 'license', label: '国家資格の施術との違い' },
  { id: 'acupuncture', label: '鍼灸との違い' },
  { id: 'not-medical', label: 'もみほぐしは医療ではありません' },
  { id: 'decline', label: 'お断りする場合' },
  { id: 'first-visit', label: 'はじめての日の流れ' },
  { id: 'courses', label: 'もみほぐしのコース' },
  { id: 'faq', label: 'よくある質問' },
]

const COMPARE = [
  {
    name: 'もみほぐし（リラクゼーション）',
    license: '国家資格の業務ではありません',
    here: 'もみほぐし・ヘッドケア・足つぼ',
  },
  {
    name: 'あん摩マッサージ指圧',
    license: 'あん摩マッサージ指圧師（国家資格）',
    here: 'ありません',
  },
  {
    name: '鍼灸（はり・きゅう）',
    license: 'はり師・きゅう師（国家資格）',
    here: '鍼灸・美容鍼（資格を持つスタッフが担当）',
  },
]

const STEPS = [
  {
    title: 'ご予約',
    body: '公式WEB予約・お電話・ホットペッパービューティーから。空き状況は公式WEB予約の画面で確かめられます。',
  },
  {
    title: 'お着替え・ご相談',
    body: 'その日ほぐしてほしい部位や、強さの好みをお聞きします。予約の枠には、この時間も入っています。',
  },
  {
    title: 'もみほぐし',
    body: '強さや気になる所は、途中でもお伝えください。',
  },
  {
    title: 'お会計',
    body: `お支払いは、${SHOP_INFO.payment.join('・')}が使えます。`,
  },
]

const faqs = [
  {
    q: 'もみほぐしに国家資格は要りますか？',
    a: '当店のもみほぐしは、国家資格が必要な「あん摩マッサージ指圧」ではなく、リラクゼーションとして手で体をほぐすものです。鍼灸・美容鍼は、はり師・きゅう師の資格を持つスタッフが担当します。',
  },
  {
    q: '痛みがある日も受けられますか？',
    a: '痛み・しびれ・発熱など体調に不安があるときは、先に医療機関にご相談ください。もみほぐしは医療ではないため、痛みの原因をみることはできません。',
  },
  {
    q: 'もみほぐしでは、体のどこをほぐしますか？',
    a: 'コースの長さで変わります。45分は首・肩・背中・腰が中心で、70分からは全身をひととおりほぐします。70分と100分には、お好きな部位を10分ほぐす時間がつきます。',
  },
  {
    q: 'はじめてで、何を伝えればいいかわかりません。',
    a: 'その日にほぐしてほしい部位と、強さの好みをお伝えください。うまく言えなくても大丈夫です。施術の前に、スタッフからもお尋ねします。',
  },
]

const related = [
  { href: '/first', label: '初めての方へ', note: '予約から帰るまでの流れ' },
  { href: '/guide/course-selection', label: 'コースの選び方', note: '時間・部位・セットで選ぶ' },
  { href: '/guide/head-care', label: 'ヘッドケア（ドライヘッドスパ）とは', note: '髪を濡らさない頭まわりのケア' },
  { href: '/guide/foot-reflexology', label: '足つぼ・リフレクソロジーとは', note: '足裏からふくらはぎまで' },
  { href: '/guide/after-care', label: '施術のあとの過ごし方', note: '当日と翌日のこと' },
  { href: '/menu/body-care', label: 'もみほぐしのメニュー', note: '45分から120分まで' },
  { href: '/menu/acupuncture', label: '鍼灸メニュー', note: 'はり師・きゅう師が担当' },
  { href: '/staff', label: 'スタッフ', note: '担当するスタッフの紹介' },
]

export default function GuideWhatIsMomihogushiPage() {
  return (
    <>
      <JsonLd data={faqSchema(faqs)} />

      {/* ===== ページの見出し ===== */}
      <div className="bg-sand-100 pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: 'ガイド', href: '/guide' }, { label: 'もみほぐしとは' }]} />
          <div className="mt-4">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">Guide</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800 leading-snug">もみほぐしとは</h1>
            <p className="mt-4 text-stone-700 text-sm leading-loose max-w-2xl">
              もみほぐしは、手で体をほぐしながら、静かに過ごしていただくリラクゼーションの時間です。国家資格の施術や鍼灸との違い、受けられない場合、はじめての日の流れまでまとめました。
            </p>
            <nav aria-label="目次" className="mt-8 bg-cream-50 border border-sand-200 p-5 max-w-xl">
              <p className="text-xs tracking-widest text-stone-600 mb-3">目次</p>
              <ol className="space-y-2 text-xs text-stone-700">
                {TOC.map((t, i) => (
                  <li key={t.id}>
                    <a href={`#${t.id}`} className="hover:text-brown-500 transition-colors">
                      {i + 1}. {t.label}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
        </div>
      </div>

      {/* ===== 1. もみほぐしとは ===== */}
      <section id="about" className="py-16 lg:py-24 bg-cream-50 scroll-mt-24">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="About" ja="もみほぐしとは" />
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p>もみほぐしは、スタッフが手で体をほぐしていく、リラクゼーションの時間です。</p>
            <p>手のひらや指を使って、首・肩・背中・腰から脚まで、全身をほぐします。</p>
            <p>
              ほぐす範囲は、コースの長さで変わります。45分は首・肩・背中・腰が中心で、70分からは全身をひととおりほぐします。
            </p>
            <p>強さは、その日の好みに合わせてお伝えください。途中で変えたいときも、その場でお知らせいただければ合わせます。</p>
          </div>
          <figure className="mt-10">
            <Image
              src="/LINE_ALBUM_もみほぐしMARISA_260615_5.jpg"
              alt="うつ伏せになった方の背中を、スタッフが両手でほぐしている様子"
              width={2048}
              height={1365}
              sizes="(min-width: 768px) 720px, 100vw"
              className="w-full h-auto"
            />
            <figcaption className="mt-2 text-xs text-stone-600">うつ伏せで背中をほぐしているところ</figcaption>
          </figure>
        </div>
      </section>

      {/* ===== 2. 国家資格の施術との違い ===== */}
      <section id="license" className="py-16 lg:py-24 bg-sand-100 scroll-mt-24">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="License" ja="国家資格の施術との違い" />
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p>体をもんだり押したりする施術の中には、国家資格が必要なものがあります。</p>
            <p>その一つが「あん摩マッサージ指圧」で、あん摩マッサージ指圧師という国家資格を持つ人が行います。</p>
            <p className="border-l-2 border-brown-300 pl-4 text-stone-800">
              当店のもみほぐしは、国家資格が必要な「あん摩マッサージ指圧」ではありません。
            </p>
            <p>リラクゼーションとして、手で体をほぐす時間をご用意しています。そのため、メニューの名前も「もみほぐし」としています。</p>
            <p>整体や整骨院も、当店のもみほぐしとは別の施術です。</p>
          </div>
          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm border-collapse">
              <caption className="text-left text-xs text-stone-600 mb-2">もみほぐしと、国家資格が必要な施術</caption>
              <thead>
                <tr className="bg-stone-800 text-cream-50 text-xs">
                  <th scope="col" className="p-3 text-left font-medium tracking-wide">施術</th>
                  <th scope="col" className="p-3 text-left font-medium tracking-wide">資格</th>
                  <th scope="col" className="p-3 text-left font-medium tracking-wide">当店のメニュー</th>
                </tr>
              </thead>
              <tbody>
                {COMPARE.map((r) => (
                  <tr key={r.name} className="border-b border-sand-200 bg-cream-50">
                    <th scope="row" className="p-3 text-left font-normal text-stone-800">{r.name}</th>
                    <td className="p-3 text-stone-700">{r.license}</td>
                    <td className="p-3 text-stone-700">{r.here}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ===== 3. 鍼灸との違い ===== */}
      <section id="acupuncture" className="py-16 lg:py-24 bg-cream-50 scroll-mt-24">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Acupuncture" ja="鍼灸との違い" />
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p>鍼灸（はり・きゅう）は、はり師・きゅう師という国家資格を持つ人が行う施術です。</p>
            <p>手でほぐすもみほぐしとは、必要な資格も、使う道具も違います。</p>
            <p>当店では、はり師・きゅう師の資格を持つスタッフ「なお」が、鍼灸と美容鍼を担当しています。担当の日時は次のとおりです。</p>
          </div>
          <dl className="mt-6 divide-y divide-sand-200 border-y border-sand-200 text-sm">
            {ACUPUNCTURE_SCHEDULE.map((s) => (
              <div key={s.day} className="flex gap-6 py-3">
                <dt className="w-32 shrink-0 text-stone-600">{s.day}</dt>
                <dd className="text-stone-800">{s.time}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 space-y-4 text-sm text-stone-700 leading-loose">
            <p>鍼灸・美容鍼のご予約は、公式WEB予約とお電話で承ります（ホットペッパービューティーでは受け付けていません）。</p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3 text-xs">
            {[
              { href: '/menu/acupuncture', label: '鍼灸メニュー' },
              { href: '/menu/beauty-acupuncture', label: '美容鍼' },
              { href: '/staff', label: 'スタッフ紹介' },
            ].map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="border border-sand-300 px-4 py-2 text-stone-700 hover:border-brown-300 hover:text-brown-500 transition-colors"
              >
                {l.label} →
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===== 4. 医療ではありません ===== */}
      <section id="not-medical" className="py-16 lg:py-24 bg-sand-100 scroll-mt-24">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Not Medical" ja="もみほぐしは医療ではありません" />
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p>もみほぐしは、医療の代わりになるものではありません。</p>
            <p>痛みやしびれの原因を調べたり、体の不調をみたりすることはできません。</p>
            <p className="border-l-2 border-brown-300 pl-4 text-stone-800">
              痛み・しびれ・発熱など体調に不安があるときは、医療機関にご相談ください。
            </p>
            <p>通院中の方は、受けてよいかを、かかりつけの医師に確かめてからお越しください。</p>
            <p>当店では、受けたあとに体がどう変わるかはお約束していません。手でほぐす時間と、静かに過ごす時間をご用意しています。</p>
          </div>
        </div>
      </section>

      {/* ===== 5. お断りする場合 ===== */}
      <section id="decline" className="py-16 lg:py-20 bg-cream-50 scroll-mt-24">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="Please Note" ja="お断りする場合があります" />
          <div className="mt-8 space-y-4 text-sm text-stone-700 leading-loose">
            <p>次のような方は、お断りする場合があります。</p>
            <ul className="space-y-2 border border-sand-200 bg-sand-100 p-5">
              <li>・妊娠中の方</li>
              <li>・おけがをされている方</li>
              <li>・咳やくしゃみが続いている方</li>
            </ul>
            <p>
              迷うときは、ご予約の前に
              <a href={PHONE_TEL} className="text-brown-600 underline underline-offset-2">
                お電話（{PHONE}）
              </a>
              でお尋ねください。
            </p>
          </div>
        </div>
      </section>

      {/* ===== 6. はじめての日の流れ ===== */}
      <section id="first-visit" className="py-16 lg:py-24 bg-sand-100 scroll-mt-24">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="First Visit" ja="はじめての日の流れ" />
          <ol className="mt-8 space-y-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-4 bg-cream-50 border border-sand-200 p-5">
                <span className="font-en text-brown-600 text-sm font-medium shrink-0">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <p className="text-sm font-medium text-stone-800 mb-1">{s.title}</p>
                  <p className="text-sm text-stone-700 leading-loose">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <figure className="mt-10">
            <Image
              src="/LINE_ALBUM_もみほぐしMARISA_260615_3.jpg"
              alt="カーテンで仕切られた施術スペース。ベッドの上にタオルとたたんだ着替えが置かれている"
              width={2048}
              height={1365}
              sizes="(min-width: 768px) 720px, 100vw"
              className="w-full h-auto"
            />
            <figcaption className="mt-2 text-xs text-stone-600">カーテンで仕切られた施術スペース</figcaption>
          </figure>
          <p className="mt-8 text-sm text-stone-700 leading-loose">
            詳しい流れは、
            <Link href="/first" className="text-brown-600 underline underline-offset-2">
              初めての方へ
            </Link>
            のページにまとめています。
          </p>
        </div>
      </section>

      {/* ===== 7. コース ===== */}
      <section id="courses" className="py-16 lg:py-24 bg-cream-50 scroll-mt-24">
        <div className="max-w-5xl mx-auto px-5 lg:px-8">
          <SectionHeader
            en="Courses"
            ja="もみほぐしのコース"
            lead="料金は税込です。はじめての方には、70分（60分＋10分サービス）が選びやすい長さです。"
          />
          <div className="mt-10">
            <CourseCards ids={['body-45', 'body-70', 'body-100', 'body-120']} cta="guide-what-is-courses" columns={2} />
          </div>
          <p className="mt-6 text-sm text-stone-700">
            時間や組み合わせで迷うときは、
            <Link href="/guide/course-selection" className="text-brown-600 underline underline-offset-2">
              コースの選び方
            </Link>
            をご覧ください。
          </p>
        </div>
      </section>

      {/* ===== 8. よくある質問 ===== */}
      <section id="faq" className="py-16 lg:py-24 bg-sand-100 scroll-mt-24">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="FAQ" ja="もみほぐしについてのよくある質問" />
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

      <BookingPanel cta="guide-what-is-bottom" />
    </>
  )
}
