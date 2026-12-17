import Script from 'next/script'

/**
 * GA4 の gtag.js を読み込む（NEXT_PUBLIC_GA_ID があるときだけ）。
 * 初期化（gtag('js')・gtag('config')）とクリックの計測は instrumentation-client.ts が先に行う。ここは本体のスクリプトを読むだけ
 */
export default function GoogleAnalytics() {
  const id = process.env.NEXT_PUBLIC_GA_ID?.trim()
  if (!id) return null
  return <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`} strategy="afterInteractive" />
}
