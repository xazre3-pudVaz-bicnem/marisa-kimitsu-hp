import Link from 'next/link'
import { SHOP_INFO, INSTAGRAM_URL, BMERIT_URL, LINE_URL, PHONE, PHONE_TEL } from '@/lib/constants'
import HpbLink from './HpbLink'

/**
 * フッター。2026-12-16：もとは上の階層のリンクだけ（メニューの詳しいページ・お悩み・ガイドへの道が無く、
 * いくつかのページはどこからもリンクされていなかった）→ 分野ごとのリンク集と、店の基本の情報（住所・電話・営業時間・駐車場）を置く
 */
const GROUPS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: 'メニュー・料金',
    links: [
      { label: 'メニュー・料金一覧', href: '/menu' },
      { label: 'もみほぐし', href: '/menu/body-care' },
      { label: 'ヘッドケア（ドライヘッドスパ）', href: '/menu/head' },
      { label: '足つぼ・リフレ', href: '/menu/foot' },
      { label: 'セットコース', href: '/menu/set' },
      { label: '鍼灸メニュー', href: '/menu/acupuncture' },
      { label: '美容鍼', href: '/menu/beauty-acupuncture' },
    ],
  },
  {
    title: 'はじめての方へ',
    links: [
      { label: '初めての方へ（流れ・持ち物）', href: '/first' },
      { label: 'コースの選び方', href: '/guide/course-selection' },
      { label: '時間・予算からコースを探す', href: '/menu#finder' },
      { label: 'もみほぐしとは', href: '/guide/what-is-momihogushi' },
      { label: 'ご予約の方法', href: '/reservation' },
      { label: 'よくある質問', href: '/faq' },
      { label: 'ガイド一覧', href: '/guide' },
    ],
  },
  {
    title: '部位・ご利用シーン',
    links: [
      { label: '部位・場面から選ぶ', href: '/symptom' },
      { label: '肩・首まわり', href: '/symptom/stiff-shoulder' },
      { label: '腰・背中まわり', href: '/symptom/lower-back' },
      { label: '目元・頭まわり', href: '/symptom/eye-fatigue' },
      { label: 'ご利用シーン一覧', href: '/scene' },
      { label: '夜遅くに（最終受付23時）', href: '/scene/night' },
      { label: '当日予約', href: '/scene/same-day' },
    ],
  },
  {
    title: 'お店について',
    links: [
      { label: 'こだわり', href: '/concept' },
      { label: 'スタッフ', href: '/staff' },
      { label: '店内・設備', href: '/salon' },
      { label: 'アクセス・駐車場', href: '/access' },
      { label: '近隣エリアから', href: '/area' },
      { label: 'ブログ', href: '/blog' },
      { label: 'プライバシーポリシー', href: '/privacy' },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="bg-stone-800 text-cream-200 mt-24">
      <div className="max-w-7xl mx-auto px-5 lg:px-8 pt-16 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_2.8fr] gap-12 mb-12">
          {/* 店の基本の情報 */}
          <div>
            <p className="font-en text-2xl font-light tracking-widest text-cream-50 mb-1">MARISA</p>
            <p className="text-xs tracking-widest text-greige-300 mb-6">もみほぐし・君津店</p>
            <dl className="text-sm text-greige-300 space-y-2 leading-relaxed">
              <div>
                <dt className="sr-only">住所</dt>
                <dd>
                  〒{SHOP_INFO.postalCode} {SHOP_INFO.address}
                </dd>
              </div>
              <div>
                <dt className="sr-only">営業時間</dt>
                <dd>営業 {SHOP_INFO.hours}</dd>
              </div>
              <div>
                <dt className="sr-only">駐車場</dt>
                <dd>{SHOP_INFO.parking}</dd>
              </div>
              <div>
                <dt className="sr-only">電話番号</dt>
                <dd>
                  <a href={PHONE_TEL} className="font-en text-lg tracking-wider text-cream-50 hover:text-cream-200">
                    {PHONE}
                  </a>
                </dd>
              </div>
            </dl>
            <div className="mt-6 grid grid-cols-2 gap-2 text-sm" data-cta="footer">
              <a
                href={BMERIT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="col-span-2 block text-center bg-brown-500 text-cream-50 py-3 tracking-wider hover:bg-brown-400 transition-colors"
              >
                空き状況を見る・WEB予約（公式）
              </a>
              {/* 鍼灸・美容鍼のページでは、ホットペッパーの代わりに電話（lib/booking-routes.ts） */}
              <HpbLink
                className="block text-center border border-greige-400 text-greige-300 py-2.5 hover:border-greige-300 hover:text-cream-50 transition-colors"
                fallback={
                  <a
                    href={PHONE_TEL}
                    className="block text-center border border-greige-400 text-greige-300 py-2.5 hover:border-greige-300 hover:text-cream-50 transition-colors"
                  >
                    電話で予約
                  </a>
                }
              >
                ホットペッパー
              </HpbLink>
              <a
                href={SHOP_INFO.googleMapRouteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-center border border-greige-400 text-greige-300 py-2.5 hover:border-greige-300 hover:text-cream-50 transition-colors"
              >
                道順（Googleマップ）
              </a>
              {LINE_URL && (
                <a
                  href={LINE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-center bg-[#06C755] text-white py-2.5 hover:opacity-90 transition-opacity"
                >
                  LINE
                </a>
              )}
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={`${LINE_URL ? '' : 'col-span-2 '}block text-center border border-greige-400 text-greige-300 py-2.5 hover:border-greige-300 hover:text-cream-50 transition-colors`}
              >
                Instagram
              </a>
            </div>
          </div>

          {/* 分野ごとのリンク */}
          <nav aria-label="サイトのご案内" className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
            {GROUPS.map((g) => (
              <div key={g.title}>
                <p className="text-xs tracking-widest text-greige-300 mb-4">{g.title}</p>
                <ul className="space-y-2.5 text-sm text-greige-300">
                  {g.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="hover:text-cream-50 transition-colors">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="border-t border-stone-700 pt-6 text-xs text-greige-400 leading-relaxed space-y-2">
          <p>
            当店はリラクゼーション（もみほぐし・ヘッドケア・足つぼ）のサロンで、医療機関ではありません。
            鍼灸メニューは、国家資格（はり師・きゅう師）を持つスタッフが担当します。
          </p>
          <p>&copy; {new Date().getFullYear()} もみほぐし・MARISA 君津店</p>
        </div>
      </div>
    </footer>
  )
}
