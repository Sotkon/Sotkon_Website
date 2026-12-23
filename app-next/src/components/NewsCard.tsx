import Image from 'next/image'
import Link from 'next/link'
import { formatDate, type Locale } from '@/lib/news'
export function NewsCard({ item, locale }: { item: any, locale: Locale }) {
  const image = typeof item.featuredImage === 'object' ? item.featuredImage : null
  return <article className="news-card"><Link href={`/news/${item.slug}?lang=${locale}`} aria-label={item.title || 'Notícia'}><div className="card-image">{image?.url ? <Image unoptimized src={image.sizes?.card?.url || image.url} alt={image.alt || item.title || ''} fill sizes="(max-width: 800px) 100vw, 33vw" /> : <div className="image-fallback" />}</div></Link><div className="card-body"><p className="eyebrow">{item.category} <span>·</span> {formatDate(item.publishedAt, locale)}</p><h2><Link href={`/news/${item.slug}?lang=${locale}`}>{item.title || 'Tradução em falta'}</Link></h2><p>{item.summary || 'Esta notícia ainda não está disponível neste idioma.'}</p></div></article>
}
