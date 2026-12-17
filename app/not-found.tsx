import type { Metadata } from 'next'
import Link from 'next/link'
import { BMERIT_URL, PHONE, PHONE_TEL } from '@/lib/constants'

export const metadata: Metadata = {
  title: 'ページが見つかりません｜MARISA 君津店',
  robots: { index: false, follow: true },
}

const LINKS = [
  { label: 'メニュー・料金', href: '/menu' },
  { label: '初めての方へ', href: '/first' },
  { label: 'アクセス・駐車場', href: '/access' },
  { label: 'よくある質問', href: '/faq' },
  { label: 'ブログ', href: '/blog' },
]

export default function NotFound() {
  return (
    <div className="min-h-[70vh] bg-cream-50 flex items-center justify-center px-5 pt-24 pb-16">
      <div className="text-center max-w-md">
        <p className="font-en text-7xl font-light text-brown-500 mb-6">404</p>
        <h1 className="text-xl font-light text-stone-800 mb-4 tracking-wide">ページが見つかりません</h1>
        <p className="text-sm text-stone-700 leading-loose mb-8">
          お探しのページは、移動したか、URL が変わった可能性があります。
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center" data-cta="not-found">
          <a
            href={BMERIT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-brown-500 text-cream-50 text-sm px-7 py-3.5 tracking-wider hover:bg-brown-600 transition-colors"
          >
            空き状況を見る・予約する
          </a>
          <a
            href={PHONE_TEL}
            className="border border-brown-400 text-brown-600 text-sm px-7 py-3.5 tracking-wider hover:bg-brown-500 hover:text-cream-50 transition-colors"
          >
            電話する（{PHONE}）
          </a>
        </div>
        <ul className="mt-10 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm">
          <li>
            <Link href="/" className="text-brown-600 border-b border-brown-300 pb-px">
              トップページ
            </Link>
          </li>
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="text-brown-600 border-b border-brown-300 pb-px">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
