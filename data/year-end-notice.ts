/**
 * 年末年始の営業のお知らせ（2026-12-25 お店からの依頼の文をそのまま載せる）。
 *
 * - トップページのお知らせ（components/sections/YearEndNotice.tsx）と、「いま受付中か」の表示
 *   （components/ui/TodayStatus.tsx）の両方がここを読む
 * - hideFrom（日本時間）を過ぎると、トップのお知らせは自動で消える（トップは ISR なので最長1時間ほど遅れる）
 * - 来年は、お店に日程を確かめてから日付と文を書きかえる。書きかえるまでは TodayStatus がもとの案内
 *   （予約ページのカレンダーでご確認ください）に戻る
 */
export const YEAR_END_NOTICE = {
  /** 年内の最後の営業日・休業日・通常営業に戻る日（日本時間） */
  lastOpenDate: '2026-12-31',
  closedDate: '2027-01-01',
  reopenDate: '2027-01-02',
  /** この日時からお知らせを出さない */
  hideFrom: '2027-01-03T00:00:00+09:00',

  title: '🎍 年末年始の営業のお知らせ 🎍',
  intro: [
    'いつも、もみほぐしMARISAをご利用いただき、誠にありがとうございます。',
    '年末年始の営業につきまして、下記のとおりご案内いたします。',
  ],
  scheduleTitle: '📅 年末年始の営業日程',
  schedule: ['12月31日（木）まで営業', '1月1日（金）のみ休業', '1月2日（土）より通常営業'],
  closing: [
    '本年も多くのお客様に足をお運びいただき、心より感謝申し上げます。',
    '来年も皆様の日々のお疲れを癒し、心安らぐひとときをお過ごしいただけるよう、技術とサービスの向上に努めてまいります🌿',
    '皆様、どうぞ健やかに良いお年をお迎えください✨',
    '2027年も、もみほぐしMARISAをどうぞよろしくお願いいたします。',
    '皆様のご来店を心よりお待ちしております。',
  ],
} as const

export const isYearEndNoticeVisible = (now: Date = new Date()): boolean =>
  now.getTime() < new Date(YEAR_END_NOTICE.hideFrom).getTime()
