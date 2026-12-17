'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { NAV_ITEMS, HPB_URL, BMERIT_URL, PHONE, PHONE_TEL, SHOP_INFO } from '@/lib/constants'
import { isAcupuncturePath } from '@/lib/booking-routes'

/**
 * ヘッダー。2026-12-16：子メニューはマウスを乗せたときだけ描いていた（サーバーの HTML に子メニューのリンクが無く、
 * クローラーから見えなかった）→ いつも HTML に入れて、CSS（hover・focus-within）で開く。右上は電話番号と「空き状況・予約」
 */
export default function Header() {
  // 鍼灸・美容鍼のページでは、メニューにホットペッパーの予約を出さない（lib/booking-routes.ts）
  const acupuncture = isAcupuncturePath(usePathname())
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled || menuOpen ? 'bg-cream-50/95 backdrop-blur-sm border-b border-sand-200 shadow-sm' : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 lg:px-8 h-16 lg:h-20 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex flex-col leading-none group shrink-0">
          <span className="font-en text-xl lg:text-2xl font-light tracking-widest text-brown-600 group-hover:text-brown-500 transition-colors">
            MARISA
          </span>
          <span className="text-[10px] tracking-widest text-stone-600 font-light">もみほぐし・君津店</span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="メインメニュー" className="hidden lg:flex items-center gap-5 xl:gap-6 text-sm">
          {NAV_ITEMS.map((item) => (
            <div key={item.label} className="relative group">
              <Link href={item.href} className="text-stone-700 hover:text-brown-500 transition-colors py-2 tracking-wide inline-block">
                {item.label}
              </Link>
              {'children' in item && (
                <div className="invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:visible group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-150 absolute top-full left-0 pt-1">
                  <ul className="bg-cream-50 border border-sand-200 rounded-sm shadow-md min-w-52 py-2">
                    {item.children.map((child) => (
                      <li key={child.href + child.label}>
                        <Link
                          href={child.href}
                          className="block px-4 py-2 text-sm text-stone-700 hover:text-brown-500 hover:bg-cream-100 transition-colors whitespace-nowrap"
                        >
                          {child.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </nav>

        {/* Desktop right: phone + reserve */}
        <div className="hidden lg:flex items-center gap-4 shrink-0" data-cta="header">
          <a href={PHONE_TEL} className="hidden xl:flex flex-col items-end leading-tight text-stone-700 hover:text-brown-500 transition-colors">
            <span className="font-en text-lg tracking-wider">{PHONE}</span>
            <span className="text-[10px] tracking-wide text-stone-600">最終受付 {SHOP_INFO.lastOrder}</span>
          </a>
          <a
            href={BMERIT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-brown-500 text-cream-50 text-sm px-5 py-2.5 tracking-wider hover:bg-brown-600 transition-colors"
          >
            空き状況・予約
          </a>
        </div>

        {/* Hamburger (mobile) */}
        <button
          type="button"
          aria-label={menuOpen ? 'メニューを閉じる' : 'メニューを開く'}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          className="lg:hidden flex flex-col gap-1.5 p-3 -mr-2"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span className={`block w-5 h-px bg-stone-800 transition-all duration-300 ${menuOpen ? 'rotate-45 translate-y-[7px]' : ''}`} />
          <span className={`block w-5 h-px bg-stone-800 transition-all duration-300 ${menuOpen ? 'opacity-0' : ''}`} />
          <span className={`block w-5 h-px bg-stone-800 transition-all duration-300 ${menuOpen ? '-rotate-45 -translate-y-[7px]' : ''}`} />
        </button>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div id="mobile-menu" className="lg:hidden bg-cream-50 border-t border-sand-200 max-h-[calc(100dvh-4rem)] overflow-y-auto">
          <nav aria-label="メインメニュー（スマートフォン）" className="px-5 py-6 flex flex-col gap-1" data-cta="mobile-menu">
            {NAV_ITEMS.map((item) => (
              <div key={item.label}>
                <Link
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="block py-3 text-stone-700 border-b border-sand-100 tracking-wide"
                >
                  {item.label}
                </Link>
                {'children' in item && (
                  <div className="pl-4">
                    {item.children.map((child) => (
                      <Link
                        key={child.href + child.label}
                        href={child.href}
                        onClick={() => setMenuOpen(false)}
                        className="block py-2.5 text-sm text-stone-600 border-b border-sand-100"
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <a
              href={BMERIT_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="mt-4 block text-center bg-brown-500 text-cream-50 py-3 tracking-wider"
            >
              空き状況を見る・WEB予約（公式）
            </a>
            <a href={PHONE_TEL} className="mt-2 block text-center border border-brown-400 text-brown-600 py-3 tracking-wider text-sm">
              電話で予約・相談する（{PHONE}）
            </a>
            {!acupuncture && (
              <a
                href={HPB_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMenuOpen(false)}
                className="mt-2 block text-center border border-sand-300 text-stone-700 py-3 tracking-wider text-sm"
              >
                ホットペッパービューティーで予約
              </a>
            )}
            <p className="mt-3 text-center text-xs text-stone-600">
              営業 {SHOP_INFO.hours}・当日予約OK
            </p>
          </nav>
        </div>
      )}
    </header>
  )
}
