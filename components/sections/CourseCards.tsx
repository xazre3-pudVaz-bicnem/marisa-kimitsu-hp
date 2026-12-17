import Link from 'next/link'
import { BMERIT_URL, HPB_COUPON_URL } from '@/lib/constants'
import { courseById, yen, type Course } from '@/data/menu'

/**
 * コースのカード（料金は data/menu.ts からだけ出す）。
 * 予約のボタンは公式WEB予約へ（メニューを選んだ状態で開くリンクは予約システムに無いので、開いた画面でこのコースを選んでもらう）。
 * どのコースのボタンかは data-course で計測する
 */
export default function CourseCards({
  ids,
  cta,
  columns = 3,
  showDetailLink = true,
}: {
  ids: string[]
  /** 計測の placement */
  cta: string
  columns?: 2 | 3
  showDetailLink?: boolean
}) {
  const courses = ids.map(courseById)
  return (
    <ul
      data-cta={cta}
      className={`grid grid-cols-1 md:grid-cols-2 ${columns === 3 ? 'lg:grid-cols-3' : ''} gap-5`}
    >
      {courses.map((c) => (
        <CourseCard key={c.id} course={c} showDetailLink={showDetailLink} />
      ))}
    </ul>
  )
}

export function CourseCard({ course: c, showDetailLink = true }: { course: Course; showDetailLink?: boolean }) {
  const officialOnly = !c.channels.includes('hpb')
  return (
    <li data-course={c.id} className="relative flex flex-col border border-sand-200 bg-cream-50 p-6 lg:p-7">
      {(c.badge || c.perk) && (
        <div className="flex gap-1.5 mb-3">
          {c.badge && <span className="text-[11px] tracking-widest bg-brown-500 text-cream-50 px-2.5 py-0.5">{c.badge}</span>}
          {c.perk && <span className="text-[11px] tracking-widest border border-brown-400 text-brown-600 px-2.5 py-0.5">{c.perk}</span>}
        </div>
      )}
      <h3 className="text-base font-medium text-stone-800 tracking-wide leading-snug">{c.name}</h3>
      {c.breakdown && <p className="mt-1 text-xs text-stone-600">{c.breakdown}</p>}
      <p className="mt-3 flex items-baseline gap-2">
        <span className="font-en text-2xl text-brown-600">{yen(c.price)}</span>
        <span className="text-xs text-stone-600">税込</span>
      </p>
      <p className="mt-1 text-xs text-stone-600">ご予約の枠：約{c.slotMinutes}分（お着替え・ご相談の時間を含む目安）</p>
      <p className="mt-3 text-sm text-stone-700 leading-relaxed">{c.summary}</p>
      {c.condition && <p className="mt-3 text-xs text-stone-600 leading-relaxed">※{c.condition}</p>}
      {officialOnly && <p className="mt-3 text-xs text-brown-600">公式WEB予約・お電話のみ（ホットペッパービューティーでは受け付けていません）</p>}
      <div className="mt-auto pt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
        <a
          href={BMERIT_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center bg-brown-500 text-cream-50 text-xs tracking-widest px-5 py-2.5 hover:bg-brown-600 transition-colors"
        >
          空き状況を見る・予約
        </a>
        {c.perk && c.channels.includes('hpb') && (
          <a
            href={HPB_COUPON_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500"
          >
            ホットペッパーのクーポン
          </a>
        )}
        {showDetailLink && (
          <Link href={c.href} className="text-xs text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500">
            詳しく見る
          </Link>
        )}
      </div>
    </li>
  )
}
