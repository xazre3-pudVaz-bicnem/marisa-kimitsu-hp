'use client'

import { useSyncExternalStore } from 'react'
import { SHOP_INFO } from '@/lib/constants'
import { YEAR_END_NOTICE } from '@/data/year-end-notice'

/**
 * 「今日は何時まで受け付けているか」を、日本時間の時計から出す（営業時間の決まりだけを使う）。
 *
 * - 空き状況は取れない（予約システムに外から読む口が無い）ので、空いている・残り何枠などは出さない。
 *   空きは「予約ページで確かめてください」と案内するだけ
 * - サーバーで描くときと、画面が動き出すまでは、時刻によらない文（営業時間）を出す
 * - 年末年始（12/26〜1/5）は営業日・時間が確かめられていないので、「営業時間内です」とは言わず、予約ページのカレンダーを見るよう案内する
 *   ただし data/year-end-notice.ts に日程がある年（2026〜2027）は、その日程を出し、通常営業に戻る日からはふだんの表示にする
 * - 最終受付は分まで比べる（23:00 ちょうどは受付中。2026-12-16 レビュー：もとは時だけで比べ、23:00〜23:09 を「終了」と出していた）
 */

type Status = { key: string; main: string; sub?: string }

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + (m || 0)
}
const OPEN_MIN = toMin(SHOP_INFO.openTime) // 10:00
const LAST_MIN = toMin(SHOP_INFO.lastOrder) // 23:00

function jstParts(d: Date) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(d)
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0)
  return { year: get('year'), month: get('month'), day: get('day'), hour: get('hour'), minute: get('minute') }
}

export function statusAt(d: Date): Status {
  const { year, month, day, hour, minute } = jstParts(d)
  const date = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  const { lastOpenDate, closedDate, reopenDate, schedule } = YEAR_END_NOTICE
  const inYearEnd = (month === 12 && day >= 26) || (month === 1 && day <= 5)
  // お店に確かめた日程がある年は、日付ごとに案内する
  if (inYearEnd && date === closedDate) {
    return { key: `${date}-holiday`, main: '本日1月1日（金）は休業です', sub: `${schedule[2]}です。` }
  }
  if (inYearEnd && date <= lastOpenDate && date.slice(0, 4) === lastOpenDate.slice(0, 4)) {
    return {
      key: `${date}-year-end-known`,
      main: `年末年始：${schedule[0]}、${schedule[1]}`,
      sub: `${schedule[2]}です。空き状況は、予約ページでご確認ください。`,
    }
  }
  const reopened = date >= reopenDate && date.slice(0, 7) === reopenDate.slice(0, 7)
  const yearEnd = inYearEnd && !reopened
  const now = hour * 60 + minute
  const state = yearEnd ? 'year-end' : now < OPEN_MIN ? 'before' : now <= LAST_MIN ? 'open' : 'closed'
  // 表示が変わるのは、日付か状態が変わったときだけ
  const key = `${month}-${day}-${state}`
  if (state === 'year-end') {
    return {
      key,
      main: '年末年始の営業日・時間は、予約ページのカレンダーでご確認ください',
      sub: `ふだんの営業は ${SHOP_INFO.hours} です。`,
    }
  }
  if (state === 'before') {
    return { key, main: `本日は ${SHOP_INFO.openTime} から営業します（最終受付 ${SHOP_INFO.lastOrder}）` }
  }
  if (state === 'open') {
    return {
      key,
      main: `ただいま営業時間内です。本日の最終受付は ${SHOP_INFO.lastOrder} です`,
      sub: '当日の空きは、予約ページの空き状況でご確認いただけます。',
    }
  }
  return {
    key,
    main: `本日の受付は終了しました（最終受付 ${SHOP_INFO.lastOrder}）。明日は ${SHOP_INFO.openTime} から営業します`,
    sub: '明日以降のご予約は、WEB予約からいつでもお申し込みいただけます。',
  }
}

// 1分ごとに確かめる（表示は key（日付と状態）が変わったときだけ描き直る）
let cached: Status | null = null
function getSnapshot(): Status {
  const next = statusAt(new Date())
  if (!cached || cached.key !== next.key) cached = next
  return cached
}
function subscribe(onChange: () => void) {
  const id = window.setInterval(onChange, 60_000)
  return () => window.clearInterval(id)
}
const getServerSnapshot = () => null

export default function TodayStatus({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const status = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  const main = status?.main ?? `営業 ${SHOP_INFO.hours}・当日のご予約も受け付けています`
  const sub = status ? status.sub : undefined
  const color = tone === 'dark' ? 'text-cream-50' : 'text-stone-800'
  const subColor = tone === 'dark' ? 'text-sand-300' : 'text-stone-600'
  return (
    <div className="min-h-[3.25rem]" aria-live="polite">
      <p className={`flex items-start gap-2 text-sm ${color}`}>
        <span aria-hidden="true" className="mt-[0.45rem] inline-block w-2 h-2 rounded-full bg-sage-500 shrink-0" />
        <span>{main}</span>
      </p>
      {sub && <p className={`mt-0.5 pl-4 text-xs ${subColor}`}>{sub}</p>}
    </div>
  )
}
