import redirectList from '@/data/redirects.json'

/**
 * data/redirects.json で転送しているブログの記事の slug（2026-12-16）。
 * この slug の記事は、書いて保存しても URL が固定ページへ転送され、一覧にも出ない（lib/blog.ts）。
 * 自動投稿は、この slug の題材を選ばない・作らない（lib/autopost/generate.ts・topics.ts）
 */
export const REDIRECTED_BLOG_SLUGS: ReadonlySet<string> = new Set(
  (redirectList as { source: string }[])
    .filter((r) => r.source.startsWith('/blog/'))
    .map((r) => r.source.slice('/blog/'.length)),
)
