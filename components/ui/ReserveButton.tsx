import Link from 'next/link'
import { BMERIT_URL } from '@/lib/constants'

interface ReserveButtonProps {
  variant?: 'dark' | 'light' | 'outline'
  size?: 'sm' | 'md' | 'lg'
  href?: string
  label?: string
  /** 計測：ページのどこのボタンか（GA4 の placement。instrumentation-client.ts） */
  cta?: string
  /** 計測：どのコースのボタンか（data/menu.ts の id。GA4 の course_id） */
  course?: string
  className?: string
}

/**
 * 予約・案内のボタン。既定の行き先は公式WEB予約（2026-06 のオーナーの指示「予約は公式を優先」。もとの既定はホットペッパー）
 */
export default function ReserveButton({
  variant = 'dark',
  size = 'md',
  href = BMERIT_URL,
  label = '空き状況を見る・予約する',
  cta,
  course,
  className = '',
}: ReserveButtonProps) {
  const isExternal = /^https?:\/\//.test(href)
  const isProtocol = /^(tel|mailto):/.test(href)

  const sizeClass = {
    sm: 'px-5 py-2.5 text-xs',
    md: 'px-7 py-3.5 text-sm',
    lg: 'px-10 py-4 text-sm',
  }[size]

  const variantClass = {
    dark: 'bg-brown-500 text-cream-50 hover:bg-brown-600',
    light: 'bg-cream-50 text-brown-600 hover:bg-sand-100',
    outline: 'border border-brown-400 text-brown-600 hover:bg-brown-500 hover:text-cream-50',
  }[variant]

  const cls = `inline-flex items-center justify-center gap-2 tracking-widest transition-colors ${sizeClass} ${variantClass} ${className}`
  const data = {
    ...(cta ? { 'data-cta': cta } : {}),
    ...(course ? { 'data-course': course } : {}),
  }

  if (isProtocol) {
    return (
      <a href={href} className={cls} {...data}>
        {label}
      </a>
    )
  }
  if (isExternal) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls} {...data}>
        {label}
      </a>
    )
  }
  return (
    <Link href={href} className={cls} {...data}>
      {label}
    </Link>
  )
}
