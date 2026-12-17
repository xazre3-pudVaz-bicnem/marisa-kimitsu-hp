/**
 * サイトの固定ページの一覧（sitemap.xml の元。ブログの記事は lib/blog.ts から別に足す）。
 * - ページを足す・消す・中身を大きく変えたら、ここを直す（lastModified は中身を変えた日。ビルドの日ではない）
 * - 転送したページ（data/redirects.json の転送元）と、検索に出さないページ（/privacy）は入れない
 * - lib/__tests__/site.test.ts が、app/ のページと食い違っていないか・転送元が混ざっていないかを確かめる
 */
export type SiteRoute = {
  path: string
  /** 中身を最後に変えた日（YYYY-MM-DD） */
  lastModified: string
  priority: number
}

const D = '2026-12-16' // 2026-12-16 の見直しで、すべての固定ページを書き直した

export const SITE_ROUTES: SiteRoute[] = [
  { path: '/', lastModified: D, priority: 1.0 },
  { path: '/menu', lastModified: D, priority: 0.9 },
  { path: '/menu/body-care', lastModified: D, priority: 0.8 },
  { path: '/menu/head', lastModified: D, priority: 0.8 },
  { path: '/menu/foot', lastModified: D, priority: 0.8 },
  { path: '/menu/set', lastModified: D, priority: 0.8 },
  { path: '/menu/acupuncture', lastModified: D, priority: 0.8 },
  { path: '/menu/beauty-acupuncture', lastModified: D, priority: 0.8 },
  { path: '/reservation', lastModified: D, priority: 0.8 },
  { path: '/first', lastModified: D, priority: 0.8 },
  { path: '/access', lastModified: D, priority: 0.8 },
  { path: '/faq', lastModified: D, priority: 0.7 },
  { path: '/concept', lastModified: D, priority: 0.6 },
  { path: '/staff', lastModified: D, priority: 0.6 },
  { path: '/salon', lastModified: D, priority: 0.6 },
  // 部位・場面から選ぶ
  { path: '/symptom', lastModified: D, priority: 0.6 },
  { path: '/symptom/stiff-shoulder', lastModified: D, priority: 0.6 },
  { path: '/symptom/lower-back', lastModified: D, priority: 0.6 },
  { path: '/symptom/eye-fatigue', lastModified: D, priority: 0.6 },
  { path: '/symptom/leg-fatigue', lastModified: D, priority: 0.6 },
  { path: '/symptom/fatigue', lastModified: D, priority: 0.6 },
  { path: '/symptom/desk-work', lastModified: D, priority: 0.6 },
  { path: '/symptom/commute-fatigue', lastModified: D, priority: 0.6 },
  { path: '/symptom/sports', lastModified: D, priority: 0.6 },
  // ご利用シーン
  { path: '/scene', lastModified: D, priority: 0.6 },
  { path: '/scene/after-work', lastModified: D, priority: 0.7 },
  { path: '/scene/night', lastModified: D, priority: 0.7 },
  { path: '/scene/same-day', lastModified: D, priority: 0.7 },
  { path: '/scene/parking', lastModified: D, priority: 0.7 },
  { path: '/scene/pair', lastModified: D, priority: 0.7 },
  { path: '/scene/men', lastModified: D, priority: 0.7 },
  { path: '/scene/ladies', lastModified: D, priority: 0.7 },
  { path: '/scene/holiday', lastModified: D, priority: 0.5 },
  { path: '/scene/before-sleep', lastModified: D, priority: 0.5 },
  { path: '/scene/stress', lastModified: D, priority: 0.5 },
  { path: '/scene/seniors', lastModified: D, priority: 0.5 },
  // 近隣エリア（店があるのは君津市杢師だけ。エリアのページは「そこから来る方への案内」）
  { path: '/area', lastModified: D, priority: 0.6 },
  { path: '/area/kisarazu', lastModified: D, priority: 0.6 },
  { path: '/area/futtsu', lastModified: D, priority: 0.6 },
  { path: '/area/sodegaura', lastModified: D, priority: 0.6 },
  // ガイド
  { path: '/guide', lastModified: D, priority: 0.5 },
  { path: '/guide/what-is-momihogushi', lastModified: D, priority: 0.6 },
  { path: '/guide/course-selection', lastModified: D, priority: 0.6 },
  { path: '/guide/head-care', lastModified: D, priority: 0.5 },
  { path: '/guide/foot-reflexology', lastModified: D, priority: 0.5 },
  { path: '/guide/frequency', lastModified: D, priority: 0.5 },
  { path: '/guide/after-care', lastModified: D, priority: 0.5 },
  { path: '/blog', lastModified: D, priority: 0.6 },
]
