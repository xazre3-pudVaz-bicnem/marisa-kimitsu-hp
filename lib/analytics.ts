/**
 * 計測（GA4）。予約・電話・地図などのボタンのクリックを、イベントとして送る。
 *
 * - GA4 の測定 ID（NEXT_PUBLIC_GA_ID）が無いときは何もしない（読み込みも送信もしない）
 * - 送るのは「どの種類のリンクを・ページのどこで押したか」だけ。氏名・電話番号・体の悩みなどの個人の情報は送らない
 * - 予約の「完了」は外部の予約システム（公式WEB予約・ホットペッパービューティー）の中で起きるので、ここでは測れない。
 *   ここで測るのは「予約のボタンを押した」まで（GA4 の管理画面で booking_click をキーイベントにする。README.md「計測」）
 */

import { SITE_URL } from './constants'

export type CtaKind = 'booking' | 'phone' | 'map' | 'social' | 'line'

export type CtaEvent = {
  /** GA4 のイベント名 */
  name: 'booking_click' | 'phone_click' | 'map_click' | 'social_click' | 'line_click'
  params: Record<string, string>
}

/** リンク先から、どのボタンかを決める（当てはまらなければ null＝送らない） */
export function classifyHref(href: string): { name: CtaEvent['name']; params: Record<string, string> } | null {
  if (!href) return null
  if (href.startsWith('tel:')) return { name: 'phone_click', params: {} }
  let url: URL
  try {
    url = new URL(href, SITE_URL)
  } catch {
    return null
  }
  const host = url.hostname
  if (host.endsWith('b-merit.jp')) return { name: 'booking_click', params: { channel: 'official' } }
  if (host === 'beauty.hotpepper.jp') {
    const page = url.pathname.includes('/coupon') ? 'coupon' : url.pathname.includes('/review') ? 'review' : 'top'
    return { name: 'booking_click', params: { channel: 'hotpepper', hpb_page: page } }
  }
  if (host.endsWith('line.me') || host === 'lin.ee') return { name: 'line_click', params: {} }
  if ((host.endsWith('google.com') || host.endsWith('google.co.jp')) && url.pathname.startsWith('/maps')) {
    return { name: 'map_click', params: { map_action: url.pathname.includes('/dir') ? 'route' : 'view' } }
  }
  if (host === 'maps.google.com' || host === 'goo.gl' || host === 'maps.app.goo.gl') return { name: 'map_click', params: { map_action: 'view' } }
  if (host.endsWith('instagram.com')) return { name: 'social_click', params: { network: 'instagram' } }
  return null
}

/** クリックされた要素から、ページのどこか（data-cta）と、コース（data-course）を読む */
export function placementOf(el: Element): { placement: string; course?: string } {
  const cta = el.closest('[data-cta]')
  const course = el.closest('[data-course]')?.getAttribute('data-course') ?? undefined
  if (cta) return { placement: cta.getAttribute('data-cta') || 'unknown', course }
  const section = el.closest('section[id], header, footer, nav, aside')
  if (section) return { placement: section.id || section.tagName.toLowerCase(), course }
  return { placement: 'body', course }
}

type Gtag = (...args: unknown[]) => void

export function sendEvent(name: string, params: Record<string, string>) {
  const w = window as unknown as { gtag?: Gtag }
  if (typeof w.gtag === 'function') w.gtag('event', name, params)
}
