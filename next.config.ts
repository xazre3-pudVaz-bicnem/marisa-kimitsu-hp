import type { NextConfig } from "next";
import redirectList from "./data/redirects.json";

/**
 * 転送（308＝恒久）。data/redirects.json（2026-12-16 に作成。理由つき）：
 * - blog-duplicate：同じ題名の作り直しの記事（〜-YYYYMMDD。2026-07〜12 に 129 本）→ もとの記事へ
 * - blog-consolidated：固定ページと同じ疑問に答えていた記事 → その固定ページへ（1つの検索意図に1つの URL）
 * - page-consolidated：同じ疑問のページ・遠い地域のページ・症状の名前のページ → いちばん近いページへ
 * 転送先がまた転送されないこと（連鎖なし）は scripts/check-content.ts ではなく lib/__tests__/site.test.ts で確かめる（npm test）
 */
type Redirect = { source: string; destination: string; reason: string };

const nextConfig: NextConfig = {
  // content/blog の記事を、公開後に描き直す関数（ISR：トップの新着・/blog・記事・カテゴリ・sitemap.xml）と
  // 毎日の自動投稿の関数（/api/cron/daily-post）にも同梱する（2026-12-07 から記事の一覧は Vercel Blob の記事と合わせて実行時にも読む。lib/blog.ts）。
  // 鍵は picomatch の部分一致（contains）でルートに照らされるので "/" だけで全ルートに効くが、
  // 照らし方が完全一致の場合にも外れないよう、使うルートも並べておく（[slug] は文字の集まりの意味になるので ** で書く）
  outputFileTracingIncludes: {
    "/": ["./content/blog/**/*"],
    "/blog": ["./content/blog/**/*"],
    "/blog/**": ["./content/blog/**/*"],
    "/sitemap.xml": ["./content/blog/**/*"],
    "/api/cron/daily-post": ["./content/blog/**/*"],
  },
  async redirects() {
    return [
      // /news（お知らせ）は WordPress（wp.marisa-kimitsu.com）を読んでいたが、2026-12 時点でそのドメインは名前が引けず、
      // 中身はいつも空だった → 2026-12-07 からブログの一覧へ。旧ドメインを第三者が取ると中身がこのサイトに出る危険もあったので読み込みごと外した
      { source: "/news", destination: "/blog", permanent: true },
      ...(redirectList as Redirect[]).map(({ source, destination }) => ({ source, destination, permanent: true })),
    ];
  },
  async headers() {
    return [
      {
        // 本番の別名（*.vercel.app）は検索に出さない（canonical は www。Cron はこの名前に来るので転送はしない）
        source: "/:path*",
        has: [{ type: "host", value: "marisa-kimitsu-hp.vercel.app" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
    ];
  },
};

export default nextConfig;
