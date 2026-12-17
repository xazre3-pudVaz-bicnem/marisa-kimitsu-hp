/**
 * 2026-12-16 に手の題材（TOPICS）から外した 28 本（同じ疑問を固定ページにまとめ、記事は data/redirects.json で固定ページへ 301）。
 * 記事は書かない。新しい題材の候補との重なり（slug・題名の似かた）の確かめにだけ使う（lib/autopost/topics.ts の validateCandidates）。
 * 題名はもとのまま（「マッサージ」・症状の名前を含む。サイトには出さない）
 */
export const CONSOLIDATED_TOPICS: readonly { slug: string; title: string }[] = [
  { slug: 'kimitsu-massage-intro', title: '君津でマッサージを探している方へ：もみほぐしMARISAの通いやすさについて' },
  { slug: 'kimitsu-after-work-massage', title: '君津市で仕事帰りに使えるマッサージサロン：夜0時まで営業のMARISAをご紹介' },
  { slug: 'kimitsu-relaxation-salon', title: '君津でリラクゼーションサロンを探す方へ：MARISA 君津店の特徴と通い方' },
  { slug: 'kisarazu-access-marisa', title: '木更津からMARISA 君津店へのアクセス：車で20分圏内の本格もみほぐしサロン' },
  { slug: 'sodegaura-marisa-access', title: '袖ケ浦からお越しの方へ：君津市MARISA 君津店までのアクセスと施術案内' },
  { slug: 'futtsu-marisa-guide', title: '富津からも通えるリラクゼーションサロン：MARISA 君津店の施術メニューとアクセス' },
  { slug: 'kimitsu-pair-massage', title: '君津市でペアで使えるマッサージサロン：ベッド3台完備のMARISAでカップル・家族利用' },
  { slug: 'kimitsu-women-friendly-salon', title: '君津市で女性も利用しやすいリラクゼーションサロン：MARISAの環境と配慮' },
  { slug: 'kimitsu-stiff-shoulder-care', title: '君津の肩こりケア：デスクワーク・スマホ疲れに効くもみほぐしの選び方' },
  { slug: 'kimitsu-lower-back-care', title: '君津の腰のつらさケア：腰痛持ちの方がMARISAのもみほぐしを選ぶ理由' },
  { slug: 'desk-work-shoulder-care', title: 'デスクワークの肩こりが抜けない方へ：体の負担をやわらげるもみほぐしのポイント' },
  { slug: 'standing-work-foot-care', title: '立ち仕事で足がだるい・むくむ方へ：足つぼ・リフレクソロジーのケア方法' },
  { slug: 'kimitsu-fatigue-recovery', title: '君津で疲労回復を目的にリラクゼーションサロンを選ぶ方へ' },
  { slug: 'sleep-quality-relaxation', title: '睡眠の質が気になる方へ：リラクゼーションが夜の休息をサポートする理由' },
  { slug: 'kimitsu-head-care-eye-fatigue', title: '君津のヘッドケア・眼精疲労対策：スマホ・PCで頭が重い方に' },
  { slug: 'momihogushi-time-selection', title: 'もみほぐしの施術時間の選び方：45分・60分・90分・120分の違いを解説' },
  { slug: 'head-set-course-appeal', title: 'ヘッドセットコースの魅力：もみほぐし＋ヘッドケアで体も頭もスッキリする理由' },
  { slug: 'body-care-foot-set-benefits', title: 'もみほぐしと足つぼを組み合わせるセットコースの効果：全身の疲れをまとめてケア' },
  { slug: 'kimitsu-head-spa-guide', title: '君津のヘッドスパ・ヘッドケアとは：MARISAのドライ式ヘッドケアについて' },
  { slug: 'kimitsu-foot-reflexology-guide', title: '君津の足つぼ・リフレクソロジーとは：施術の流れと選び方のポイント' },
  { slug: 'kimitsu-acupuncture-menu', title: '鍼灸メニューのある君津のリラクゼーションサロン：MARISAの鍼灸師による施術' },
  { slug: 'beauty-acupuncture-guide', title: '美容鍼（美顔鍼）とは：顔周りのケアを目的とした鍼灸施術の基本知識' },
  { slug: 'kimitsu-full-body-120min', title: '君津の全身もみほぐし：120分コースで全身をじっくりケアするメリット' },
  { slug: 'regular-momihogushi-benefits', title: '定期的にもみほぐしサロンに通うことで変わること：週1・月2回のメンテナンスの効果' },
  { slug: 'after-work-relaxation-lifestyle', title: '仕事帰りにリラクゼーションサロンを活用するライフスタイル：夜0時まで営業の使い方' },
  { slug: 'momihogushi-vs-seitai', title: 'もみほぐしとマッサージ・整体の違い：自分に合ったリラクゼーションを選ぶコツ' },
  { slug: 'first-visit-guide', title: 'もみほぐしサロンで初めて施術を受けるときの流れ：予約から帰宅まで' },
  { slug: 'after-session-care', title: 'もみほぐしを受けた後の過ごし方：施術後に気をつけると効果を感じやすくなること' },
]
