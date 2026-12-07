import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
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
};

export default nextConfig;
