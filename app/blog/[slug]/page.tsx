import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import Breadcrumb from '@/components/ui/Breadcrumb'
import ReserveButton from '@/components/ui/ReserveButton'
import JsonLd from '@/components/seo/JsonLd'
import { blogPostingSchema } from '@/lib/schema'
import { pillarLinksFor } from '@/lib/pillar-links'
import { getAllSlugs, getPostBySlug, getRelatedPosts, formatDate, bodyWithoutLeadingH1, CATEGORY_NAMES } from '@/lib/blog'
import { HPB_URL, PHONE, PHONE_TEL, SHOP_INFO } from '@/lib/constants'
import { MENU_VERIFIED_AT } from '@/data/menu'

// 記事の一覧は Vercel Blob（毎日の自動投稿）からも読むので ISR にする。公開の合図（/api/cron/daily-post）ですぐ描き直す
export const revalidate = 3600
// ビルドの後に Vercel Blob に増えた記事も、最初に開かれたときに描く
export const dynamicParams = true

type Props = {
  params: Promise<{ slug: string }>
}

const verifiedLabel = MENU_VERIFIED_AT.replace(/^(\d{4})-(\d{2})-(\d{2})$/, (_, y, m, d) => `${y}年${Number(m)}月${Number(d)}日`)

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = await getPostBySlug(slug)
  if (!post) return { title: '記事が見つかりません｜MARISA 君津店', robots: { index: false, follow: true } }

  const description = post.description || post.title
  return {
    title: `${post.title}｜MARISA 君津店`,
    description,
    keywords: post.tags,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      siteName: SHOP_INFO.name,
      title: post.title,
      description,
      url: `/blog/${slug}`,
      type: 'article',
      publishedTime: post.date,
      images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
      locale: 'ja_JP',
    },
    twitter: { card: 'summary_large_image' },
  }
}

export async function generateStaticParams() {
  return (await getAllSlugs()).map((slug) => ({ slug }))
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params
  const post = await getPostBySlug(slug)
  if (!post) notFound()

  const related = await getRelatedPosts(post, 3)
  const pillars = pillarLinksFor({ title: post.title, tags: post.tags, body: post.content }, 4)
  // 鍼灸・美容鍼の記事：ホットペッパービューティーでは予約できないので、そのボタンを出さない
  const isAcupuncture = /鍼/.test(`${post.title} ${post.tags.join(' ')}`)

  return (
    <>
      <JsonLd
        data={blogPostingSchema({
          slug,
          title: post.title,
          description: post.description || post.title,
          datePublished: post.date,
          keywords: post.tags,
        })}
      />

      <div className="bg-sand-100 pt-24 pb-10 lg:pt-32 lg:pb-12">
        <div className="max-w-4xl mx-auto px-5 lg:px-8">
          <Breadcrumb
            items={[
              { label: 'ブログ', href: '/blog' },
              ...(post.category ? [{ label: CATEGORY_NAMES[post.category] || post.category, href: `/blog/category/${post.category}` }] : []),
              { label: post.title.slice(0, 30) + (post.title.length > 30 ? '…' : '') },
            ]}
          />
        </div>
      </div>

      <div className="bg-cream-50 pb-24 lg:pb-32">
        <article className="max-w-3xl mx-auto px-5 lg:px-8">
          {/* Article Header */}
          <header className="mb-10 pt-8">
            <div className="flex flex-wrap items-center gap-3 mb-5">
              <time dateTime={post.date} className="text-xs text-stone-600 tracking-wide">
                {formatDate(post.date)}
              </time>
              {post.category && (
                <Link
                  href={`/blog/category/${post.category}`}
                  className="text-xs text-brown-600 border border-brown-300 px-2 py-0.5 hover:bg-brown-500 hover:text-cream-50 transition-colors"
                >
                  {CATEGORY_NAMES[post.category] || post.category}
                </Link>
              )}
            </div>
            <h1 className="text-2xl lg:text-3xl font-light tracking-wide text-stone-800 leading-relaxed">{post.title}</h1>
            {post.tags.length > 0 && (
              <ul className="flex flex-wrap gap-2 mt-5" aria-label="タグ">
                {post.tags.map((tag) => (
                  <li key={tag} className="text-[11px] text-stone-600 tracking-wide border border-sand-200 px-2 py-0.5">
                    {tag}
                  </li>
                ))}
              </ul>
            )}
          </header>

          {/* Article Body */}
          <div className="prose-marisa max-w-none">
            {/* 本文の先頭の「# 題名」は外し、ほかの h1 も h2 にする（ページの h1 は上の題名1つだけ） */}
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ h1: 'h2' }}>
              {bodyWithoutLeadingH1(post.content)}
            </ReactMarkdown>
          </div>

          {/* About this article */}
          <aside className="mt-12 border-l-2 border-sand-300 pl-5 text-xs text-stone-600 leading-relaxed">
            この記事は、{SHOP_INFO.name}がまとめました。料金・営業時間・担当日は、
            <Link href="/menu" className="underline underline-offset-2">
              メニュー・料金
            </Link>
            のページ（{verifiedLabel}に確認）を正としてください。体の不調が続くときは、医療機関にご相談ください。
          </aside>

          {/* CTA */}
          <div className="mt-10 bg-sand-100 border border-sand-200 p-7 lg:p-8 text-center" data-cta="blog-post">
            <p className="text-xs tracking-widest text-brown-600 uppercase mb-3">Reservation</p>
            <p className="text-sm text-stone-700 mb-6 leading-loose">
              {SHOP_INFO.name}（君津市杢師）
              <br />
              営業 {SHOP_INFO.hours}・当日予約OK・無料駐車場あり
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <ReserveButton cta="blog-post" label="空き状況を見る・予約する" />
              <ReserveButton href={PHONE_TEL} cta="blog-post" variant="outline" label={`電話する（${PHONE}）`} />
              {!isAcupuncture && <ReserveButton href={HPB_URL} cta="blog-post" variant="outline" label="ホットペッパービューティー" />}
            </div>
            {isAcupuncture && <p className="mt-4 text-xs text-stone-600">鍼灸・美容鍼のご予約は、公式WEB予約・お電話のみです。</p>}
          </div>

          {/* Pillar pages */}
          <nav className="mt-12 pt-10 border-t border-sand-200" aria-labelledby="pillars-title">
            <h2 id="pillars-title" className="text-sm tracking-wide text-stone-800 mb-5">
              この記事に関係するページ
            </h2>
            <ul className="grid grid-cols-2 gap-3">
              {pillars.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="block border border-sand-200 text-center py-3 px-2 text-sm text-stone-700 hover:border-brown-300 hover:text-brown-600 transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Related posts */}
          {related.length > 0 && (
            <section className="mt-12 pt-10 border-t border-sand-200" aria-labelledby="related-title">
              <h2 id="related-title" className="text-sm tracking-wide text-stone-800 mb-6">
                関連する記事
              </h2>
              <ul className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {related.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/blog/${p.slug}`} className="group block h-full border border-sand-200 p-5 hover:border-sand-300 transition-colors">
                      <time dateTime={p.date} className="text-[11px] text-stone-600 tracking-wide">
                        {formatDate(p.date)}
                      </time>
                      <p className="mt-1 text-sm text-stone-700 leading-snug group-hover:text-brown-600 transition-colors line-clamp-3">{p.title}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>
      </div>
    </>
  )
}
