import { HPB_REVIEWS, reviewCheckedLabel } from '@/data/reviews'
import { HPB_REVIEW_URL } from '@/lib/constants'

/**
 * 口コミの件数と平均（ホットペッパービューティーの掲載の数字を、出どころと日付つきで）。
 * 口コミの本文は載せない・作らない。構造化データの星も付けない（data/reviews.ts）
 */
export default function ReviewSummary({ compact = false }: { compact?: boolean }) {
  const r = HPB_REVIEWS
  if (compact) {
    return (
      <p className="text-xs text-stone-600">
        {r.source}の口コミ {r.count}件・平均 {r.average.toFixed(2)}（{reviewCheckedLabel()}・{r.period}）
      </p>
    )
  }
  return (
    <div className="bg-cream-50 border border-sand-200 p-7 lg:p-10">
      <div className="flex flex-col sm:flex-row sm:items-end gap-6 sm:gap-10">
        <div>
          <p className="text-xs tracking-widest text-stone-600 mb-2">{r.source}の口コミ</p>
          <p className="flex items-baseline gap-3">
            <span className="font-en text-5xl font-light text-brown-600">{r.average.toFixed(2)}</span>
            <span className="text-sm text-stone-700">/ 5（{r.count}件）</span>
          </p>
        </div>
        <ul className="grid grid-cols-2 gap-x-8 gap-y-1.5 text-sm text-stone-700">
          {r.categories.map((c) => (
            <li key={c.label} className="flex justify-between gap-4">
              <span>{c.label}</span>
              <span className="font-en text-base text-brown-600">{c.score.toFixed(1)}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-6 text-xs text-stone-600 leading-relaxed">
        {reviewCheckedLabel()}の{r.source}の掲載より（{r.period}）。口コミの本文は、掲載ページでお読みいただけます。
      </p>
      <a
        href={HPB_REVIEW_URL}
        target="_blank"
        rel="noopener noreferrer"
        data-cta="reviews"
        className="mt-4 inline-block text-sm text-brown-600 border-b border-brown-300 pb-px hover:text-brown-500"
      >
        口コミを読む（ホットペッパービューティー）→
      </a>
    </div>
  )
}
