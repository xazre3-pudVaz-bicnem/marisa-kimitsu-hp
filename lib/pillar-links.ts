/**
 * 記事の話題 → 固定ページ（メニュー・場面・部位・ガイド・エリア）への内部リンク。
 * ブログの記事のページ（app/blog/[slug]/page.tsx の「あわせて読みたい」）と、自動投稿の記事を書く指示（lib/autopost/generate.ts）で共通。
 * 固定ページを足す・消す・名前を変えたら、ここと lib/autopost/site-pages.ts を直す。
 * 行き先は今ある固定ページだけ（data/redirects.json の転送元は入れない。lib/__tests__/site.test.ts で確かめる）
 */
export type PillarLink = { href: string; label: string; re: RegExp }

export const PILLAR_LINKS: PillarLink[] = [
  { href: '/menu/beauty-acupuncture', label: '美容鍼（美顔鍼）', re: /美容鍼|美顔鍼/g },
  { href: '/menu/acupuncture', label: '鍼灸メニュー', re: /鍼灸|はり師|鍼(?!灸)/g },
  { href: '/menu/head', label: 'ヘッドケア（ドライヘッドスパ）', re: /ヘッドケア|ヘッドスパ|頭皮|頭まわり|頭の/g },
  { href: '/menu/foot', label: '足つぼ・リフレクソロジー', re: /足つぼ|足裏|リフレ/g },
  { href: '/menu/set', label: 'セットコース', re: /セット/g },
  { href: '/menu/body-care', label: 'もみほぐし（全身）', re: /全身|もみほぐし\s*\d+分/g },
  { href: '/scene/night', label: '夜遅くに（最終受付23時）', re: /夜|仕事帰り|最終受付/g },
  { href: '/scene/same-day', label: '当日予約したい', re: /当日/g },
  { href: '/scene/pair', label: 'ペア・ご夫婦・ご家族で', re: /ペア|夫婦|家族|カップル|友人|友だち/g },
  { href: '/scene/men', label: '男性の方・メンズ', re: /男性|メンズ/g },
  { href: '/scene/ladies', label: '女性の方', re: /女性/g },
  { href: '/scene/parking', label: '車で（無料駐車場）', re: /駐車場|車で/g },
  { href: '/area/kisarazu', label: '木更津からのご来店', re: /木更津/g },
  { href: '/area/futtsu', label: '富津からのご来店', re: /富津|青堀|大貫/g },
  { href: '/area/sodegaura', label: '袖ケ浦からのご来店', re: /袖ケ浦|袖ヶ浦/g },
  { href: '/symptom/desk-work', label: 'デスクワークのあと', re: /デスクワーク|パソコン|在宅勤務/g },
  { href: '/symptom/commute-fatigue', label: '車の運転・通勤のあと', re: /運転|通勤/g },
  { href: '/symptom/sports', label: '運動・スポーツのあと', re: /運動|スポーツ|ランニング|ゴルフ|筋トレ/g },
  { href: '/symptom/stiff-shoulder', label: '肩・首まわり', re: /肩|首/g },
  { href: '/symptom/lower-back', label: '腰・背中まわり', re: /腰|背中/g },
  { href: '/symptom/leg-fatigue', label: '脚・足裏', re: /脚|ふくらはぎ|立ち仕事/g },
  { href: '/symptom/eye-fatigue', label: '目元・頭まわり', re: /目元|画面|スマホ/g },
  { href: '/guide/course-selection', label: 'コースの選び方', re: /コース|何分|選び方/g },
  { href: '/guide/after-care', label: 'ほぐしたあとの過ごし方', re: /あとの過ごし方|帰ってから|お風呂|入浴/g },
  { href: '/guide/frequency', label: '通うペースの考え方', re: /ペース|頻度|通い方|習慣|定期的/g },
  { href: '/guide/what-is-momihogushi', label: 'もみほぐしとは', re: /もみほぐしとは|違い/g },
  { href: '/first', label: '初めての方へ', re: /初めて|はじめて/g },
]

/** どの記事にも足す候補（話題で選べなかったとき） */
export const DEFAULT_PILLARS: Omit<PillarLink, 're'>[] = [
  { href: '/menu', label: 'メニュー・料金' },
  { href: '/first', label: '初めての方へ' },
  { href: '/reservation', label: 'ご予約の方法' },
]

/** 題名・タグ・本文から、関係の深い固定ページを max 件まで選ぶ（題名は3倍・タグは2倍の重み） */
export function pillarLinksFor(input: { title: string; tags?: string[]; body?: string }, max = 4): Omit<PillarLink, 're'>[] {
  const count = (re: RegExp, text: string) => {
    re.lastIndex = 0
    return (text.match(re) ?? []).length
  }
  const scored = PILLAR_LINKS.map((p, i) => ({
    p,
    i,
    score: count(p.re, input.title) * 3 + count(p.re, (input.tags ?? []).join(' ')) * 2 + Math.min(count(p.re, input.body ?? ''), 5),
  }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .map(({ p }) => ({ href: p.href, label: p.label }))

  const out: Omit<PillarLink, 're'>[] = []
  for (const link of [...scored, ...DEFAULT_PILLARS]) {
    if (out.length >= max) break
    if (!out.some((o) => o.href === link.href)) out.push(link)
  }
  return out
}
