import Link from 'next/link'
import { SITE_URL } from '@/lib/constants'
import { jsonLdString } from '@/lib/schema'

interface BreadcrumbItem {
  label: string
  href?: string
}

interface BreadcrumbProps {
  items: BreadcrumbItem[]
}

export default function Breadcrumb({ items }: BreadcrumbProps) {
  const all = [{ label: 'ホーム', href: '/' }, ...items]

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: all.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.label,
      ...(item.href ? { item: `${SITE_URL}${item.href}` } : {}),
    })),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(schema) }}
      />
      <nav aria-label="パンくずリスト" className="py-3">
        <ol className="flex flex-wrap items-center gap-x-2 text-xs text-stone-600">
          {all.map((item, i) => (
            <li key={i} className="flex items-center gap-x-2">
              {i > 0 && <span aria-hidden="true">/</span>}
              {item.href ? (
                <Link href={item.href} className="hover:text-brown-400 transition-colors">
                  {item.label}
                </Link>
              ) : (
                <span className="text-stone-700" aria-current="page">{item.label}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  )
}
