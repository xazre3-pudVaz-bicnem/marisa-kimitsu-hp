/**
 * 口コミの数字（ホットペッパービューティーの口コミページ・2026-12-16 に確かめた）。
 *
 * - サイトに載せるのは、出どころと日付つきの「件数・平均」だけ。口コミの本文は写さない（書いた人の文章で、掲載の許しも取っていない）
 * - 構造化データ（AggregateRating・Review）には入れない：自分の店の口コミを自分のサイトの星にするのは、
 *   Google の「自己提供型のレビュー」の決まりで表示されない・ガイドライン違反になるため
 * - 2026-06 のサイトの立ち上げのときに入れた「お客様の声」（年代・性別つきの文）は、実在の確かめと掲載の許しが取れないので外した（2026-12-16）
 * - 数字を変えるときは、口コミページを開いて確かめてから、日付ごと直す
 */
export const HPB_REVIEWS = {
  source: 'ホットペッパービューティー',
  count: 100,
  average: 4.89,
  /** HPB の表示は「直近1年間の集計」 */
  period: '直近1年間の集計',
  categories: [
    { label: '雰囲気', score: 5.0 },
    { label: '接客サービス', score: 5.0 },
    { label: '技術・仕上がり', score: 4.9 },
    { label: 'メニュー・料金', score: 4.8 },
  ],
  checkedAt: '2026-12-16',
} as const

export const reviewCheckedLabel = () => {
  const [y, m, d] = HPB_REVIEWS.checkedAt.split('-').map(Number)
  return `${y}年${m}月${d}日時点`
}
