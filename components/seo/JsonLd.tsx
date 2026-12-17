import { jsonLdString } from '@/lib/schema'

/** JSON-LD を出す（< をエスケープする。1つのオブジェクトでも配列でも） */
export default function JsonLd({ data }: { data: unknown }) {
  const items = Array.isArray(data) ? data : [data]
  return (
    <>
      {items.map((d, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(d) }} />
      ))}
    </>
  )
}
