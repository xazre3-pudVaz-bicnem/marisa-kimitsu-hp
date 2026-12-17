'use client'

import type { ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { HPB_URL } from '@/lib/constants'
import { isAcupuncturePath } from '@/lib/booking-routes'

/**
 * ホットペッパービューティーへのリンク。鍼灸・美容鍼のページでは出さない（代わりに fallback を出す。lib/booking-routes.ts）。
 * フッターのようなサーバー側の部品から使うため、ページの場所を読むこの部分だけをブラウザ側の部品にした（2026-12-16）
 */
export default function HpbLink({ className, children, fallback = null }: { className?: string; children: ReactNode; fallback?: ReactNode }) {
  const pathname = usePathname()
  if (isAcupuncturePath(pathname)) return <>{fallback}</>
  return (
    <a href={HPB_URL} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  )
}
