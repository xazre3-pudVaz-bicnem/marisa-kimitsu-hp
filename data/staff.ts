/*
 * スタッフの置き場所（/staff・鍼灸のページ・構造化データ・事実の控えの検査で共通）。2026-12-16 に app/staff/page.tsx から移した。
 * 出どころ：
 * - 在籍・担当メニュー：オーナーの指示（2026-06-22・06-24・07-05 のコミット）
 * - なおの資格（はり師・きゅう師）：オーナーの指示（2026-06-22）
 * - 経験年数・ひとこと：ホットペッパービューティーのスタッフ紹介（2026-12-16 に確認。なお 歴8年・ゆい 歴5年・ながさわ 歴3年）
 * 載せない：確かめられない研修・技術の主張、作った「スタッフの言葉」、写真が無い人の「写真準備中」。
 * 未確認（オーナーに確認中。docs/content-rules.md）：めい（ホットペッパービューティーに載っていない）、ゆかわ（ホットペッパービューティーにだけ載っている）
 */
/** ホットペッパービューティーのスタッフ紹介を確かめた日（経験年数・ひとことの出どころ） */
export const HPB_CHECKED = '2026年12月16日'

export type Staff = {
  id: string
  name: string
  role: string
  credential?: string
  years?: string
  quote?: string
  menus: string[]
  intro: string
  image?: { src: string; alt: string }
  links?: { label: string; href: string }[]
}

/**
 * 資格（credential）を変えるときは data/facts-lock.ts の LICENSED も直す（違うと npm test・npm run build が止まる）。
 * 資格は、免許を確かめたものだけを書く（作った資格・経歴は載せない）
 */
export const STAFF: Staff[] = [
  {
    id: 'owner',
    name: 'オーナー',
    role: 'オーナー・セラピスト',
    menus: ['もみほぐし', '足つぼ', 'ヘッドケア'],
    intro: 'お店の運営と、もみほぐし・足つぼ・ヘッドケアを担当しています。',
    // 写真はオーナー（2026-06 のコミット「スタッフページのオーナー写真を実際の写真に変更」）。写っているのは、うつ伏せのお客様の腰まわりをほぐすところ
    image: { src: '/0V2A1767_0.JPG', alt: 'オーナーが、うつ伏せのお客様の腰まわりをほぐしているようす' },
  },
  {
    id: 'nao',
    name: 'なお',
    role: 'セラピスト',
    credential: 'はり師・きゅう師（国家資格）',
    years: '歴8年',
    quote: '癒される施術を提供致します！',
    menus: ['鍼灸メニュー', '美容鍼', 'もみほぐし', 'ヘッドケア'],
    intro: '鍼灸メニュー・美容鍼の鍼は、すべて「なお」が行います。担当日は金曜・土曜が中心です。',
    image: { src: '/S__15343701.jpg', alt: 'セラピスト「なお」がお客様の頭をほぐしているようす' },
    links: [
      { label: '鍼灸メニュー', href: '/menu/acupuncture' },
      { label: '美容鍼（美顔鍼）', href: '/menu/beauty-acupuncture' },
    ],
  },
  {
    id: 'yui',
    name: 'ゆい',
    role: 'セラピスト',
    years: '歴5年',
    quote: 'ご満足頂ける様な施術致します',
    menus: ['もみほぐし', '足つぼ'],
    intro: 'もみほぐしと足つぼを中心に担当しています。',
    image: { src: '/LINE_ALBUM_もみほぐしMARISA_260615_5.jpg', alt: 'セラピストがお客様の背中をほぐしているようす' },
  },
  {
    id: 'mei',
    name: 'めい',
    role: 'セラピスト',
    menus: ['もみほぐし', 'ヘッドケア'],
    intro: 'もみほぐしとヘッドケアを中心に担当しています。',
  },
  {
    id: 'nagasawa',
    name: 'ながさわ',
    role: 'セラピスト（不定期）',
    years: '歴3年',
    quote: 'リフレッシュして頂きたいです！',
    menus: ['もみほぐし'],
    intro: '不定期で出勤しています。出勤日は、予約ページの日時の画面でご確認ください。',
  },
]
