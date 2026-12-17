/**
 * 画面が動き出す前に1回だけ走る（Next.js の instrumentation-client）。
 * GA4 の準備と、予約・電話・地図・Instagram・LINE のリンクのクリックの計測（ページの全体で1つの聞き手。ボタンごとの処理は持たない）。
 * GA4 の ID（NEXT_PUBLIC_GA_ID）が無いときは何もしない。
 */
import { classifyHref, placementOf, sendEvent } from '@/lib/analytics'

const GA_ID = process.env.NEXT_PUBLIC_GA_ID?.trim()

if (GA_ID && typeof window !== 'undefined') {
  try {
    const w = window as unknown as { dataLayer: unknown[]; gtag: (...args: unknown[]) => void }
    w.dataLayer = w.dataLayer || []
    // gtag.js が読み込まれるまでの間のイベントも、この順で dataLayer に積まれて送られる
    w.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer.push(arguments)
    }
    w.gtag('js', new Date())
    w.gtag('config', GA_ID)

    document.addEventListener(
      'click',
      (ev) => {
        const target = ev.target as Element | null
        const a = target?.closest?.('a[href]') as HTMLAnchorElement | null
        if (!a) return
        const hit = classifyHref(a.getAttribute('href') || '')
        if (!hit) return
        const { placement, course } = placementOf(a)
        sendEvent(hit.name, {
          ...hit.params,
          placement,
          ...(course ? { course_id: course } : {}),
          page_path: window.location.pathname,
          link_text: (a.textContent || '').trim().slice(0, 40),
        })
      },
      { capture: true },
    )
  } catch {
    // 計測の失敗でページを止めない
  }
}
