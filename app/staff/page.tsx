import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import Breadcrumb from '@/components/ui/Breadcrumb'
import SectionHeader from '@/components/ui/SectionHeader'
import BookingPanel from '@/components/sections/BookingPanel'
import JsonLd from '@/components/seo/JsonLd'
import { faqSchema, staffSchema } from '@/lib/schema'
import { HPB_STAFF_URL, SHOP_INFO } from '@/lib/constants'
import { NOMINATION_FEE, yen } from '@/data/menu'
import { HPB_CHECKED, STAFF } from '@/data/staff'

/*
 * スタッフ紹介（2026-12-16 に書き直し）。スタッフの情報と出どころは data/staff.ts
 */

export const metadata: Metadata = {
  title: 'スタッフ紹介｜はり師・きゅう師が在籍｜MARISA 君津店',
  description: `もみほぐし・MARISA 君津店のスタッフ紹介。鍼灸メニュー・美容鍼は国家資格（はり師・きゅう師）を持つ「なお」が担当します。指名料は${yen(NOMINATION_FEE)}。ご予約のときにスタッフを選べます。`,
  keywords: ['君津 もみほぐし スタッフ', '君津 はり師', '君津 鍼灸 担当', 'MARISA 君津 指名'],
  openGraph: {
    siteName: SHOP_INFO.name,
    title: 'スタッフ紹介｜MARISA 君津店',
    description: '鍼灸メニュー・美容鍼は、国家資格（はり師・きゅう師）を持つスタッフが担当します。',
    url: '/staff',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
    locale: 'ja_JP',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: '/staff' },
}

const FAQ = [
  {
    q: '指名はできますか？料金はかかりますか？',
    a: `できます。公式WEB予約では日時の画面で、ホットペッパービューティーでは予約の画面でスタッフを選べます。指名料は${yen(NOMINATION_FEE)}です。`,
  },
  {
    q: '指名しなくても大丈夫ですか？',
    a: 'はい。指名がないときは、その時間に出勤しているスタッフが担当します。',
  },
  {
    q: '鍼灸や美容鍼は、どのスタッフが担当しますか？',
    a: '国家資格（はり師・きゅう師）を持つ「なお」が担当します。ほかのスタッフは鍼を行いません。',
  },
  {
    q: '施術のあいだ、話さずに過ごしてもいいですか？',
    a: 'はい、大丈夫です。力加減や、ほぐしてほしいところだけお伝えいただければ、あとは静かにお過ごしください。',
  },
]

export default function StaffPage() {
  return (
    <>
      <JsonLd
        data={[
          // 資格のあるスタッフだけを構造化データにする（資格は data/staff.ts。data/facts-lock.ts の控えと同じでないとビルドが止まる）
          ...staffSchema(
            STAFF.filter((s) => s.credential).map((s) => {
              const credential = s.credential!.replace(/（国家資格）$/, '')
              return { name: s.name, jobTitle: `セラピスト（${credential}）`, credential, knowsAbout: s.menus.map((m) => m.replace(/メニュー$/, '')) }
            }),
          ),
          faqSchema(FAQ),
        ]}
      />

      {/* ===== Header ===== */}
      <div className="bg-sand-100 pt-24 pb-12 lg:pt-32 lg:pb-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <Breadcrumb items={[{ label: 'スタッフ紹介' }]} />
          <div className="mt-4 max-w-3xl">
            <p className="font-en text-xs tracking-widest uppercase text-brown-600 mb-3">Staff</p>
            <h1 className="text-3xl lg:text-4xl font-light tracking-wide text-stone-800">スタッフ紹介</h1>
            <p className="mt-5 text-stone-700 text-sm leading-loose">
              もみほぐし・ヘッドケア・足つぼは、セラピストが担当します。鍼灸メニューと美容鍼は、国家資格（はり師・きゅう師）を持つ「なお」が担当します。
              ご予約のときにスタッフを選べます（指名料 {yen(NOMINATION_FEE)}）。
            </p>
          </div>
        </div>
      </div>

      {/* ===== Staff ===== */}
      <section className="py-16 lg:py-20 bg-cream-50">
        <div className="max-w-6xl mx-auto px-5 lg:px-8">
          <ul className="space-y-14 lg:space-y-16">
            {STAFF.map((s) => (
              <li key={s.id} className={`grid gap-6 lg:gap-10 items-start ${s.image ? 'md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]' : ''}`}>
                {s.image && (
                  <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-sand-100">
                    <Image src={s.image.src} alt={s.image.alt} fill className="object-cover object-top" sizes="(max-width: 768px) 100vw, 40vw" />
                  </div>
                )}
                <div className={s.image ? '' : 'border-l-2 border-sand-300 pl-6'}>
                  <p className="text-xs tracking-widest text-brown-600">{s.role}</p>
                  <h2 className="mt-2 text-2xl font-light tracking-widest text-stone-800">{s.name}</h2>
                  {(s.credential || s.years) && (
                    <p className="mt-3 flex flex-wrap gap-2 text-xs">
                      {s.credential && <span className="bg-brown-600 text-cream-50 px-2.5 py-1 tracking-wide">{s.credential}</span>}
                      {s.years && <span className="border border-sand-300 text-stone-700 px-2.5 py-1">セラピスト{s.years}</span>}
                    </p>
                  )}
                  <p className="mt-4 text-sm text-stone-700 leading-loose">{s.intro}</p>
                  {s.quote && (
                    <blockquote className="mt-4 text-sm text-stone-800 leading-relaxed">
                      「{s.quote}」
                      <span className="block mt-1 text-xs text-stone-600">（ホットペッパービューティーのスタッフ紹介より）</span>
                    </blockquote>
                  )}
                  <div className="mt-5">
                    <p className="text-xs text-stone-600 mb-2">主に担当するメニュー</p>
                    <ul className="flex flex-wrap gap-2">
                      {s.menus.map((m) => (
                        <li key={m} className="text-xs border border-sand-200 px-3 py-1.5 text-stone-700 bg-cream-100">
                          {m}
                        </li>
                      ))}
                    </ul>
                  </div>
                  {s.links && (
                    <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                      {s.links.map((l) => (
                        <Link key={l.href} href={l.href} className="text-brown-600 border-b border-brown-300 pb-px">
                          {l.label}
                        </Link>
                      ))}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-12 text-xs text-stone-600 leading-relaxed">
            ※ 経験年数とひとことは、
            <a href={HPB_STAFF_URL} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2" data-cta="staff-hpb">
              ホットペッパービューティーのスタッフ紹介
            </a>
            の記載です（{HPB_CHECKED}に確認）。出勤日は、予約ページの日時の画面でご確認ください。
          </p>
        </div>
      </section>

      {/* ===== How we work ===== */}
      <section className="py-16 lg:py-20 bg-cream-100">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="How We Work" ja="担当するときに大切にしていること" />
          <ul className="mt-8 space-y-5 text-sm text-stone-700 leading-loose">
            <li>
              <span className="font-medium text-stone-800">はじめに、うかがいます。</span>
              ほぐしてほしいところ、力加減の好み、今日の体調をうかがってから始めます。
            </li>
            <li>
              <span className="font-medium text-stone-800">力加減は、いつでも変えられます。</span>
              強い・弱いと感じたら、途中でも遠慮なくお伝えください。
            </li>
            <li>
              <span className="font-medium text-stone-800">鍼は、資格を持つスタッフだけが行います。</span>
              鍼灸メニュー・美容鍼の担当は「なお」です。
            </li>
          </ul>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="py-16 lg:py-20 bg-cream-50">
        <div className="max-w-3xl mx-auto px-5 lg:px-8">
          <SectionHeader en="FAQ" ja="スタッフ・指名のよくある質問" />
          <dl className="mt-8 divide-y divide-sand-200 border-y border-sand-200">
            {FAQ.map((f) => (
              <div key={f.q} className="py-5">
                <dt className="font-medium text-stone-800">{f.q}</dt>
                <dd className="mt-2 text-sm text-stone-700 leading-relaxed">{f.a}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <Link href="/concept" className="text-brown-600 border-b border-brown-300 pb-px">
              お店のこだわり
            </Link>
            <Link href="/salon" className="text-brown-600 border-b border-brown-300 pb-px">
              店内・設備
            </Link>
            <Link href="/reservation" className="text-brown-600 border-b border-brown-300 pb-px">
              ご予約の方法
            </Link>
          </div>
        </div>
      </section>

      <BookingPanel cta="staff-bottom" />
    </>
  )
}
