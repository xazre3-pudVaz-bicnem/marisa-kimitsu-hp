'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { BMERIT_URL } from '@/lib/constants'

/**
 * 時間・ほぐしたいところ・予算から、コースを絞り込む（体の状態を判定するものではない。料金と時間の表を絞るだけ）。
 * サーバーで描くときは「すべて」の状態の一覧が出る（JavaScript が無くても全部のコースが読める）
 */
export type FinderCourse = {
  id: string
  name: string
  minutes: number
  slotMinutes: number
  price: number
  focus: 'body' | 'head-set' | 'foot-set' | 'head-only' | 'foot-only'
  breakdown?: string
  href: string
  badge?: string
  perk?: string
}

const TIME = [
  { id: 'all', label: 'すべて' },
  { id: 'short', label: '60分まで' },
  { id: 'mid', label: '70〜100分' },
  { id: 'long', label: '120分' },
] as const
const FOCUS = [
  { id: 'all', label: 'すべて' },
  { id: 'body', label: '全身（もみほぐし）' },
  { id: 'head-set', label: '全身＋頭' },
  { id: 'foot-set', label: '全身＋足裏' },
  { id: 'head-only', label: '頭だけ' },
  { id: 'foot-only', label: '足だけ' },
] as const
const BUDGET = [
  { id: 'all', label: 'すべて' },
  { id: '4500', label: '¥4,500まで' },
  { id: '7000', label: '¥7,000まで' },
  { id: '9000', label: '¥9,000まで' },
] as const

const yen = (n: number) => `¥${n.toLocaleString('ja-JP')}`

function Chips<T extends string>({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string
  options: readonly { id: T; label: string }[]
  value: T
  onChange: (v: T) => void
}) {
  return (
    <fieldset>
      <legend className="text-xs tracking-widest text-stone-600 mb-2">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={value === o.id}
            onClick={() => onChange(o.id)}
            className={`px-3.5 py-2 text-xs tracking-wide border transition-colors ${
              value === o.id ? 'bg-brown-500 border-brown-500 text-cream-50' : 'bg-cream-50 border-sand-300 text-stone-700 hover:border-brown-300'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

export default function CourseFinder({ courses }: { courses: FinderCourse[] }) {
  const [time, setTime] = useState<(typeof TIME)[number]['id']>('all')
  const [focus, setFocus] = useState<(typeof FOCUS)[number]['id']>('all')
  const [budget, setBudget] = useState<(typeof BUDGET)[number]['id']>('all')

  const list = useMemo(() => {
    return courses
      .filter((c) => {
        if (time === 'short' && c.minutes > 60) return false
        if (time === 'mid' && (c.minutes < 70 || c.minutes > 100)) return false
        if (time === 'long' && c.minutes < 120) return false
        if (focus !== 'all' && c.focus !== focus) return false
        if (budget !== 'all' && c.price > Number(budget)) return false
        return true
      })
      .sort((a, b) => a.price - b.price || a.minutes - b.minutes)
  }, [courses, time, focus, budget])

  return (
    <div className="border border-sand-200 bg-cream-50 p-5 lg:p-8" data-cta="course-finder">
      <div className="grid gap-5 lg:grid-cols-3">
        <Chips legend="時間" options={TIME} value={time} onChange={setTime} />
        <Chips legend="ほぐしたいところ" options={FOCUS} value={focus} onChange={setFocus} />
        <Chips legend="ご予算（税込）" options={BUDGET} value={budget} onChange={setBudget} />
      </div>
      <p className="mt-6 text-xs text-stone-600" aria-live="polite">
        {list.length}件のコース（料金の安い順）
      </p>
      {list.length === 0 ? (
        <p className="mt-3 text-sm text-stone-700">
          条件に合うコースがありません。条件をひとつ「すべて」に戻してみてください。
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-sand-200 border-y border-sand-200">
          {list.map((c) => (
            <li key={c.id} data-course={c.id} className="py-4 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-stone-800">
                  {c.name}
                  {c.badge && <span className="ml-2 text-[11px] tracking-widest bg-brown-500 text-cream-50 px-2 py-0.5 align-middle">{c.badge}</span>}
                  {c.perk && (
                    <span className="ml-2 text-[11px] tracking-widest border border-brown-400 text-brown-600 px-2 py-0.5 align-middle">{c.perk}</span>
                  )}
                </p>
                <p className="mt-0.5 text-xs text-stone-600">
                  {c.breakdown ? `${c.breakdown}・` : ''}ご予約の枠 約{c.slotMinutes}分
                </p>
              </div>
              <p className="font-en text-xl text-brown-600 sm:w-24 sm:text-right">{yen(c.price)}</p>
              <div className="flex items-center gap-4">
                <a
                  href={BMERIT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center bg-brown-500 text-cream-50 text-xs tracking-widest px-4 py-2 hover:bg-brown-600"
                >
                  空き状況・予約
                </a>
                <Link href={c.href} className="text-xs text-brown-600 border-b border-brown-300 pb-px">
                  詳しく
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
