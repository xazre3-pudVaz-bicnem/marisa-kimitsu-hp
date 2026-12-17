import type { Metadata } from 'next'
import Breadcrumb from '@/components/ui/Breadcrumb'
import { PHONE, PHONE_TEL, SHOP_INFO } from '@/lib/constants'

/*
 * プライバシーポリシー（2026-12-16 に新しく作った。フッターからリンク）。
 * - アクセス解析（GA4）は NEXT_PUBLIC_GA_ID があるときだけ動く。文もそれに合わせて切り替える
 * - 解析に送るのは「どのページで・どの種類のボタン（予約・電話・地図など）が押されたか」だけ。氏名・電話番号・体調などは送らない
 *   （instrumentation-client.ts・lib/analytics.ts）
 * - 予約システムの会社名は出さない（2026-07 のオーナーの指示で、公式の予約システムの名前はサイトに出さない）
 */
const GA_ON = Boolean(process.env.NEXT_PUBLIC_GA_ID?.trim())

export const metadata: Metadata = {
  title: 'プライバシーポリシー｜MARISA 君津店',
  description: 'もみほぐし・MARISA 君津店のウェブサイトでの、個人情報とアクセス解析の取り扱いについて。',
  robots: { index: false, follow: true },
  alternates: { canonical: '/privacy' },
}

export default function PrivacyPage() {
  return (
    <div className="bg-cream-50 pt-24 pb-20 lg:pt-32">
      <div className="max-w-3xl mx-auto px-5 lg:px-8">
        <Breadcrumb items={[{ label: 'プライバシーポリシー' }]} />
        <h1 className="mt-4 text-3xl font-light tracking-wide text-stone-800">プライバシーポリシー</h1>
        <div className="mt-10 space-y-10 text-sm text-stone-700 leading-loose">
          <section>
            <h2 className="text-lg font-medium text-stone-800">1. このページについて</h2>
            <p className="mt-3">
              {SHOP_INFO.name}（以下「当店」）が運営するこのウェブサイトで、お客様の情報をどのように扱うかを説明します。
            </p>
          </section>

          <section>
            <h2 className="text-lg font-medium text-stone-800">2. ご予約のときの情報</h2>
            <p className="mt-3">
              このサイトには、お名前などを入力するフォームはありません。ご予約は、外部の予約サービス（公式WEB予約・ホットペッパービューティー）か、お電話で承ります。
              予約サービスに入力された情報は、それぞれのサービスの決まりに沿って扱われます。当店は、いただいた情報をご予約の確認・ご連絡のためにだけ使います。
            </p>
          </section>

          <section>
            <h2 className="text-lg font-medium text-stone-800">3. アクセス解析</h2>
            {GA_ON ? (
              <>
                <p className="mt-3">
                  このサイトでは、サイトの使われ方を知って使いやすくするために、Google アナリティクスを使っています。Google アナリティクスは Cookie
                  を使って、見られたページや、押されたボタンの種類（予約・電話・地図など）と場所を集計します。お名前・電話番号・体調などの情報は送りません。
                </p>
                <p className="mt-3">
                  集計の仕組みは
                  <a
                    href="https://policies.google.com/technologies/partner-sites?hl=ja"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brown-600 underline underline-offset-2"
                  >
                    Google のポリシー
                  </a>
                  をご覧ください。集計されたくないときは、
                  <a
                    href="https://tools.google.com/dlpage/gaoptout?hl=ja"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brown-600 underline underline-offset-2"
                  >
                    Google アナリティクス オプトアウト アドオン
                  </a>
                  を使うか、ブラウザの設定で Cookie を無効にしてください。
                </p>
              </>
            ) : (
              <p className="mt-3">
                いまは、アクセス解析のツールは使っていません。使い始めるときは、このページで内容をお知らせします。
              </p>
            )}
          </section>

          <section>
            <h2 className="text-lg font-medium text-stone-800">4. 地図の表示</h2>
            <p className="mt-3">
              一部のページには Google マップを埋め込んでいます。地図の表示のために、Google が Cookie などを使うことがあります。
            </p>
          </section>

          <section>
            <h2 className="text-lg font-medium text-stone-800">5. サイトの配信の記録</h2>
            <p className="mt-3">
              サイトを表示するためのサーバーには、アクセスの日時やIPアドレスなどの記録が一時的に残ります。サイトを安定して配信するためにだけ使います。
            </p>
          </section>

          <section>
            <h2 className="text-lg font-medium text-stone-800">6. お問い合わせ</h2>
            <p className="mt-3">
              {SHOP_INFO.name}　{SHOP_INFO.address}
              <br />
              電話：
              <a href={PHONE_TEL} className="text-brown-600 underline underline-offset-2">
                {PHONE}
              </a>
              （受付 {SHOP_INFO.hours}）
            </p>
          </section>

          <p className="text-xs text-stone-600">2026年12月16日 制定</p>
        </div>
      </div>
    </div>
  )
}
