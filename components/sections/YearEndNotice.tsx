import { YEAR_END_NOTICE, isYearEndNoticeVisible } from '@/data/year-end-notice'

/** 年末年始の営業のお知らせ（トップページ）。文と日付は data/year-end-notice.ts。期間が過ぎたら何も出さない */
export default function YearEndNotice() {
  if (!isYearEndNoticeVisible()) return null
  const n = YEAR_END_NOTICE
  return (
    <section id="notice" className="bg-cream-100 py-14 lg:py-20" aria-labelledby="notice-title">
      <div className="max-w-2xl mx-auto px-5 lg:px-8">
        <div className="bg-cream-50 border border-brown-300 px-5 py-8 sm:px-10 sm:py-10">
          <h2 id="notice-title" className="text-center text-lg sm:text-2xl font-light tracking-wide text-stone-800">
            {n.title}
          </h2>
          <div className="mt-6 space-y-3 text-sm text-stone-700 leading-loose">
            {n.intro.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
          <div className="mt-6 border-y border-sand-300 py-6">
            <h3 className="text-sm tracking-widest text-brown-600">{n.scheduleTitle}</h3>
            <ul className="mt-3 space-y-2 text-base font-medium text-stone-800">
              {n.schedule.map((t) => (
                <li key={t}>・{t}</li>
              ))}
            </ul>
          </div>
          <div className="mt-6 space-y-3 text-sm text-stone-700 leading-loose">
            {n.closing.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
