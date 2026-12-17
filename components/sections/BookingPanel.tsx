import Link from 'next/link'
import { BMERIT_URL, HPB_URL, LINE_URL, PHONE, PHONE_TEL, SHOP_INFO } from '@/lib/constants'

/**
 * 予約の案内（ページの終わりに置く共通の箱）。
 * - 空き状況は、公式WEB予約の画面で見られる（メニューを選ぶ → 日時の画面）。サイトでは空きを作って見せない
 * - 鍼灸・美容鍼は公式WEB予約・電話だけ（ホットペッパービューティーには載っていない）
 * - LINE は、公式の LINE が用意されて NEXT_PUBLIC_LINE_URL が入ったときだけ出す
 */
export default function BookingPanel({
  cta,
  title = 'ご予約・空き状況の確認',
  lead,
  acupunctureOnly = false,
  tone = 'brown',
}: {
  /** 計測の placement（例：menu-bottom） */
  cta: string
  title?: string
  lead?: string
  /** 鍼灸・美容鍼のページ（ホットペッパーのボタンを出さない） */
  acupunctureOnly?: boolean
  tone?: 'brown' | 'cream'
}) {
  const dark = tone === 'brown'
  return (
    <section
      data-cta={cta}
      aria-labelledby={`${cta}-title`}
      className={dark ? 'py-20 lg:py-24 bg-brown-600 text-cream-50' : 'py-20 lg:py-24 bg-cream-100 text-stone-800'}
    >
      <div className="max-w-3xl mx-auto px-5 lg:px-8 text-center">
        <p className={`font-en text-xs tracking-widest uppercase mb-3 ${dark ? 'text-sand-200' : 'text-brown-600'}`}>Reservation</p>
        <h2 id={`${cta}-title`} className="text-2xl lg:text-3xl font-light tracking-wide mb-5">
          {title}
        </h2>
        <p className={`text-sm leading-loose mb-8 ${dark ? 'text-sand-200' : 'text-stone-700'}`}>
          {lead ??
            `営業 ${SHOP_INFO.hours}。当日のご予約も受け付けています。空き状況は公式WEB予約の画面（メニューを選んだあとの日時の画面）でご確認いただけます。`}
        </p>
        <div className="flex flex-col sm:flex-row sm:flex-wrap justify-center gap-3">
          <a
            href={BMERIT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center justify-center px-8 py-4 text-sm tracking-widest transition-colors ${
              dark ? 'bg-cream-50 text-brown-700 hover:bg-sand-100' : 'bg-brown-500 text-cream-50 hover:bg-brown-600'
            }`}
          >
            空き状況を見る・WEB予約（公式）
          </a>
          <a
            href={PHONE_TEL}
            className={`inline-flex items-center justify-center px-8 py-4 text-sm tracking-widest border transition-colors ${
              dark ? 'border-cream-200 text-cream-50 hover:bg-brown-500' : 'border-brown-400 text-brown-600 hover:bg-cream-50'
            }`}
          >
            電話する（{PHONE}）
          </a>
          {!acupunctureOnly && (
            <a
              href={HPB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center justify-center px-8 py-4 text-sm tracking-widest border transition-colors ${
                dark ? 'border-cream-200/60 text-cream-100 hover:bg-brown-500' : 'border-sand-300 text-stone-700 hover:bg-cream-50'
              }`}
            >
              ホットペッパービューティーで予約
            </a>
          )}
          {LINE_URL && (
            <a
              href={LINE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center px-8 py-4 text-sm tracking-widest bg-[#06C755] text-white hover:opacity-90"
            >
              LINEで相談する
            </a>
          )}
        </div>
        <p className={`mt-6 text-xs leading-relaxed ${dark ? 'text-sand-200' : 'text-stone-600'}`}>
          {acupunctureOnly
            ? '鍼灸・美容鍼のご予約は、公式WEB予約またはお電話で承ります（ホットペッパービューティーでは受け付けていません）。'
            : '鍼灸・美容鍼は公式WEB予約・お電話のみ。ペアでのご予約は、あらかじめお電話でご確認ください。'}
          <Link href="/reservation" className="underline underline-offset-2">
            予約方法の違い
          </Link>
        </p>
      </div>
    </section>
  )
}
