/**
 * 構造化データ（JSON-LD）の組み立て。店の事実は lib/constants.ts、料金は data/menu.ts だけから作る。
 *
 * 2026-12-16 に整理：
 * - 店は1つの実体（@id = SITE_URL/#business・HealthAndBeautyBusiness）にまとめ、全ページの layout で1回だけ出す。
 *   もとは layout の LocalBusiness・トップの HealthAndBeautyBusiness・アクセスの LocalBusiness・いくつかのページの
 *   HealthAndBeautyBusiness が、同じ @id や別の中身で重なっていた（電話は仮の番号・緯度経度は約 1.6km ずれ）
 * - ページのデータ（Service・FAQPage・BlogPosting など）は @id で店を指す
 * - サイト内検索は無いので WebSite の SearchAction は外した（/blog?q= は検索しない）
 * - 口コミの星（AggregateRating・Review）は入れない（自己提供型のレビューは対象外）
 */
import { PHONE_INTL, SHOP_INFO, SITE_URL, INSTAGRAM_URL, HPB_URL } from '@/lib/constants'
import { COURSES, CATEGORY_LABELS, MAIN_PRICE_RANGE, type Course } from '@/data/menu'

export const BUSINESS_ID = `${SITE_URL}/#business`
export const WEBSITE_ID = `${SITE_URL}/#website`

const abs = (path: string) => (path.startsWith('http') ? path : `${SITE_URL}${path}`)

/** JSON-LD の文字列（</script> を閉じさせないよう < をエスケープ。Next.js のガイドどおり） */
export const jsonLdString = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c')

const offerFor = (c: Course) => ({
  '@type': 'Offer',
  name: c.name,
  price: String(c.price),
  priceCurrency: 'JPY',
  ...(c.condition ? { description: c.condition } : {}),
  url: abs(c.href),
})

export function businessSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'HealthAndBeautyBusiness',
    '@id': BUSINESS_ID,
    name: SHOP_INFO.name,
    alternateName: ['MARISA 君津店', 'もみほぐしMARISA', 'マリザ'],
    description:
      '千葉県君津市杢師のもみほぐし・リラクゼーションサロン。もみほぐし・ヘッドケア（ドライヘッドスパ）・足つぼのほか、はり師・きゅう師の資格を持つスタッフによる鍼灸・美容鍼。10:00〜24:00営業（最終受付23:00）・当日予約可・無料駐車場あり。',
    url: SITE_URL,
    telephone: PHONE_INTL,
    image: [
      abs('/LINE_ALBUM_もみほぐしMARISA_260615_1.jpg'),
      abs('/LINE_ALBUM_もみほぐしMARISA_260615_2.jpg'),
      abs('/LINE_ALBUM_もみほぐしMARISA_260615_28.jpg'),
    ],
    logo: { '@type': 'ImageObject', url: abs('/logo.jpg'), width: 1279, height: 1279 },
    address: {
      '@type': 'PostalAddress',
      postalCode: SHOP_INFO.postalCode,
      addressRegion: SHOP_INFO.addressRegion,
      addressLocality: SHOP_INFO.addressLocality,
      streetAddress: SHOP_INFO.streetAddress,
      addressCountry: 'JP',
    },
    geo: { '@type': 'GeoCoordinates', latitude: SHOP_INFO.lat, longitude: SHOP_INFO.lng },
    hasMap: SHOP_INFO.googleMapUrl,
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: '10:00',
        // 0時に閉まる（開く時刻より前の時刻＝日をまたいで閉まる、の書き方）
        closes: '00:00',
      },
    ],
    priceRange: `¥${MAIN_PRICE_RANGE.min.toLocaleString('ja-JP')}〜¥${MAIN_PRICE_RANGE.max.toLocaleString('ja-JP')}`,
    currenciesAccepted: 'JPY',
    paymentAccepted: SHOP_INFO.payment.join(', '),
    areaServed: ['君津市', '木更津市', '富津市', '袖ケ浦市'].map((name) => ({ '@type': 'City', name })),
    amenityFeature: [
      ['無料駐車場', true],
      ['当日予約', true],
      [`夜${Number(SHOP_INFO.lastOrder.split(':')[0])}時まで受付（${Number(SHOP_INFO.closeTime.split(':')[0])}時閉店）`, true],
      ['ベッド3台・ペア利用', true],
      ['男性の利用', true],
      ['女性スタッフ在籍', true],
      ['着替えの用意', true],
      ['クレジットカード・PayPay', true],
    ].map(([name, value]) => ({ '@type': 'LocationFeatureSpecification', name, value })),
    knowsAbout: ['もみほぐし', 'リラクゼーション', 'ドライヘッドスパ', 'ヘッドケア', '足つぼ', 'リフレクソロジー', '鍼灸', '美容鍼'],
    sameAs: [INSTAGRAM_URL, HPB_URL],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'メニュー・料金',
      itemListElement: (['body', 'headset', 'footset', 'head', 'foot', 'acupuncture', 'beauty'] as const).map((cat) => ({
        '@type': 'OfferCatalog',
        name: CATEGORY_LABELS[cat],
        itemListElement: COURSES.filter((c) => c.category === cat).map(offerFor),
      })),
    },
  }
}

export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: SHOP_INFO.name,
    url: SITE_URL,
    inLanguage: 'ja',
    publisher: { '@id': BUSINESS_ID },
  }
}

/** メニューのページの Service（そのページのコースの料金を Offer に） */
export function serviceSchema(input: { name: string; path: string; description: string; courses: Course[]; serviceType?: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${abs(input.path)}#service`,
    name: input.name,
    serviceType: input.serviceType ?? input.name,
    description: input.description,
    url: abs(input.path),
    provider: { '@id': BUSINESS_ID },
    areaServed: ['君津市', '木更津市', '富津市', '袖ケ浦市'].map((name) => ({ '@type': 'City', name })),
    offers: input.courses.map(offerFor),
  }
}

export function faqSchema(faqs: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }
}

export function blogPostingSchema(input: {
  slug: string
  title: string
  description: string
  datePublished: string
  dateModified?: string
  keywords: string[]
}) {
  const url = abs(`/blog/${input.slug}`)
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    headline: input.title,
    description: input.description,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    datePublished: input.datePublished,
    dateModified: input.dateModified || input.datePublished,
    image: abs('/og-image.jpg'),
    author: { '@type': 'Organization', '@id': BUSINESS_ID, name: SHOP_INFO.name, url: SITE_URL },
    publisher: { '@id': BUSINESS_ID },
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@type': 'Thing', name: 'もみほぐし・リラクゼーション' },
    keywords: input.keywords.join(', '),
    inLanguage: 'ja',
  }
}

/** スタッフ（Person）。資格は、オーナーが伝えた事実（鍼灸の担当者の はり師・きゅう師）だけを書く */
export function staffSchema(people: { name: string; jobTitle: string; credential?: string; knowsAbout: string[] }[]) {
  return people.map((p) => ({
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: p.name,
    jobTitle: p.jobTitle,
    worksFor: { '@id': BUSINESS_ID },
    knowsAbout: p.knowsAbout,
    ...(p.credential
      ? {
          hasCredential: {
            '@type': 'EducationalOccupationalCredential',
            credentialCategory: '国家資格',
            name: p.credential,
          },
        }
      : {}),
  }))
}
