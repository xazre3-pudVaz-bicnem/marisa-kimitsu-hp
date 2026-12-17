'use client'

import { usePathname } from 'next/navigation'
import { BMERIT_URL, HPB_URL, PHONE_TEL, SHOP_INFO } from '@/lib/constants'
import { isAcupuncturePath } from '@/lib/booking-routes'

/**
 * スマホの画面下の予約バー（全ページ）。
 * 2026-12-16：もとは「WEB予約・LINE予約・Instagram」。LINE の URL が無いときの「LINE予約」はホットペッパーに飛んでいた
 * （押した人が LINE だと思って別の予約先に着く）→ LINE のボタンをやめ、本当に使える4つ（空き状況の確認＝公式WEB予約・電話・
 * ホットペッパー・道順）にした。計測は data-cta="mobile-bar"（instrumentation-client.ts）
 * 鍼灸・美容鍼のページでは、ホットペッパーのボタンを出さない（鍼灸はホットペッパーに載っておらず、公式WEB予約・電話だけ。
 * ページの場所を読むため、この部品だけブラウザ側の部品にした。2026-12-16。どのページかは lib/booking-routes.ts）
 */
const item = 'flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] leading-tight tracking-wide transition-colors'

export default function MobileReserveBar() {
  const acupuncture = isAcupuncturePath(usePathname())
  return (
    <div
      data-cta="mobile-bar"
      className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-cream-50/95 backdrop-blur border-t border-sand-200 shadow-[0_-4px_16px_rgba(44,40,36,0.08)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className={`grid ${acupuncture ? 'grid-cols-[1.35fr_1fr_1fr]' : 'grid-cols-[1.35fr_1fr_1fr_1fr]'} divide-x divide-sand-200`}>
        <a
          href={BMERIT_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={`${item} bg-brown-500 text-cream-50 font-medium hover:bg-brown-600`}
        >
          <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span>空き状況・予約</span>
        </a>
        <a href={PHONE_TEL} className={`${item} text-brown-600 hover:bg-cream-100`}>
          <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.95.68l1.5 4.49a1 1 0 01-.5 1.21l-2.26 1.13a11.04 11.04 0 005.52 5.52l1.13-2.26a1 1 0 011.21-.5l4.49 1.5a1 1 0 01.68.95V19a2 2 0 01-2 2h-1C9.72 21 3 14.28 3 6V5z" />
          </svg>
          <span>電話する</span>
        </a>
        {!acupuncture && (
          <a href={HPB_URL} target="_blank" rel="noopener noreferrer" className={`${item} text-brown-600 hover:bg-cream-100`}>
            <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M7 7h.01M7 3h5a1.99 1.99 0 011.41.59l7 7a2 2 0 010 2.82l-7 7a2 2 0 01-2.82 0l-7-7A1.99 1.99 0 013 12V7a4 4 0 014-4z" />
            </svg>
            <span>ホットペッパー</span>
          </a>
        )}
        <a href={SHOP_INFO.googleMapRouteUrl} target="_blank" rel="noopener noreferrer" className={`${item} text-brown-600 hover:bg-cream-100`}>
          <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M17.66 16.66L13.41 20.9a2 2 0 01-2.83 0l-4.24-4.24a8 8 0 1111.32 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span>道順を見る</span>
        </a>
      </div>
    </div>
  )
}
