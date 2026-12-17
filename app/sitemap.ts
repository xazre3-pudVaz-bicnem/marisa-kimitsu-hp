import type { MetadataRoute } from 'next'
import { unstable_cache } from 'next/cache'
import { getAllPosts } from '@/lib/blog'
import { BLOB_TAG } from '@/lib/autopost/blob'
import { SITE_URL } from '@/lib/constants'
import { SITE_ROUTES } from '@/data/site-routes'

// 固定ページは data/site-routes.ts（中身を変えた日を lastModified にする。ビルドの日にしない）
const staticRoutes: MetadataRoute.Sitemap = SITE_ROUTES.map((r) => ({
  url: `${SITE_URL}${r.path === '/' ? '/' : r.path}`,
  lastModified: new Date(`${r.lastModified}T00:00:00+09:00`),
  priority: r.priority,
}))

// ブログの記事（content/blog と Vercel Blob の毎日の自動投稿）を載せる。
// Vercel でビルドすると sitemap.xml は静的なファイルになり、revalidate も revalidatePath も効かない（次のデプロイまで古いまま）
// → 毎回この関数で返し、中身は Next.js のキャッシュ（タグ BLOB_TAG・1時間）に持つ。公開の合図（/api/cron/daily-post の
//   revalidateTag(BLOB_TAG)）ですぐ捨てる。鍵にデプロイの ID を入れて、新しいデプロイが前のデプロイの中身を出さないようにする
export const dynamic = 'force-dynamic'

const cachedSitemap = unstable_cache(buildSitemap, ['marisa-sitemap-v2', process.env.VERCEL_DEPLOYMENT_ID ?? 'local'], {
  tags: [BLOB_TAG],
  revalidate: 3600,
})

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return cachedSitemap()
}

async function buildSitemap(): Promise<MetadataRoute.Sitemap> {
  // サイトのブログの記事（/blog と同じ一覧）。2026-12-07 に WordPress の追加分を外した（ホストが無く、いつも 0 件だった）
  const blogPosts = await getAllPosts()
  const blogRoutes: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    ...(post.date ? { lastModified: new Date(`${post.date}T00:00:00+09:00`) } : {}),
    priority: 0.5,
  }))

  return [...staticRoutes, ...blogRoutes]
}
