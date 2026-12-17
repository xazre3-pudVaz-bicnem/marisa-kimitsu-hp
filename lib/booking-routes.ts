/**
 * 予約の窓口の出し分け（2026-12-16）。
 * 鍼灸・美容鍼はホットペッパービューティーに載っておらず、公式WEB予約とお電話だけで受ける。
 * そのページでは、ホットペッパーへのボタン・リンクを出さない（スマホ下のバー・ヘッダーのメニュー・フッター）。
 * 鍼灸のページを足す・URL を変えたら、ここを直す
 */
export const ACUPUNCTURE_PATHS = ['/menu/acupuncture', '/menu/beauty-acupuncture'] as const

export function isAcupuncturePath(pathname: string | null | undefined): boolean {
  const p = pathname ?? ''
  return ACUPUNCTURE_PATHS.some((a) => p === a || p.startsWith(`${a}/`))
}
