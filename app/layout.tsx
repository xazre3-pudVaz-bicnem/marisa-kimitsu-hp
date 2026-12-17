import type { Metadata } from 'next'
import { Cormorant_Garamond } from 'next/font/google'
import './globals.css'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import MobileReserveBar from '@/components/layout/MobileReserveBar'
import JsonLd from '@/components/seo/JsonLd'
import GoogleAnalytics from '@/components/analytics/GoogleAnalytics'
import { SITE_URL } from '@/lib/constants'
import { businessSchema, websiteSchema } from '@/lib/schema'

// 2026-12-16：日本語の本文は端末のフォント（iPhone・Mac はヒラギノ、Android は Noto Sans CJK、Windows はメイリオ・游ゴシック）で出す（app/globals.css の --font-sans）。
// Noto Sans JP（Web フォント）は、日本語の文字を約 120 個のファイルに分けて配るため、4 つの太さで @font-face が 497 個（描画を止める CSS 136 KB）、
// トップページだけでフォントのファイルを 36 本読み、そのたびに組み直していた（スマホの Lighthouse：LCP 9.3 秒。本番も 6.6 秒）。
// Android の端末のフォントは Noto Sans JP と同じ書体の系統。戻すときは Noto_Sans_JP を読み、--font-sans の先頭に var(--font-noto-sans) を足す

// 2026-12-16：Noto Serif JP は読み込んでいたが、どのクラスにも使われていなかった（ダウンロードだけ増える）→ 外した

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-cormorant',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: '君津のもみほぐし・リラクゼーション｜MARISA 君津店｜夜0時まで営業',
    // 各ページの title はどれも店名で終わっている → ここで足すと二重になっていた（2026-12-07 に '%s｜MARISA 君津店' から変更）
    template: '%s',
  },
  description:
    '君津市杢師のもみほぐし・リラクゼーションサロン。10時〜0時営業（最終受付23時）・当日予約OK・無料駐車場あり。もみほぐし・ヘッドケア・足つぼ・鍼灸。君津駅から車で約5分。',
  openGraph: {
    type: 'website',
    locale: 'ja_JP',
    siteName: 'もみほぐし・MARISA 君津店',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'もみほぐし・MARISA 君津店' }],
  },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" className={cormorant.variable}>
      {/* スマホは画面下に予約バー（高さ約 3.6rem＋端末の下の余白）が重なるので、その分だけ下を空ける */}
      <body className="flex flex-col min-h-screen bg-cream-50 text-stone-800 pb-[calc(3.75rem+env(safe-area-inset-bottom))] lg:pb-0">
        {/* 店（@id=/#business）とサイトの構造化データは、ここで全ページに1回だけ出す（lib/schema.ts） */}
        <JsonLd data={[websiteSchema(), businessSchema()]} />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <MobileReserveBar />
        <GoogleAnalytics />
      </body>
    </html>
  )
}
