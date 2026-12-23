import Image from 'next/image'
import Link from 'next/link'
import { Header, Footer } from '@/components/SiteChrome'
import { getNews } from '@/lib/news'
import { supportedLocales, type Locale } from '@/lib/i18n'
import { NewsCard } from '@/components/NewsCard'
export const dynamic = 'force-dynamic'
export default async function Home({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const { lang = 'pt' } = await searchParams; const locale = (supportedLocales.includes(lang as Locale) ? lang : 'pt') as Locale
  const latest = await getNews(locale, 3); const lead: any = latest.docs.find((item: any) => item.featured) || latest.docs[0]; const leadImage: any = typeof lead?.featuredImage === 'object' ? lead.featuredImage : null
  return <><Header locale={locale}/><main><section className="hero">{leadImage?.url && <Image unoptimized className="hero-image" src={leadImage.url} alt="" fill priority sizes="100vw"/>}<div className="hero-content"><p className="kicker">Sotkon Waste Systems · demo</p><h1>Infraestrutura urbana pensada para durar.</h1><p>Uma demonstração editorial para comunicar sistemas de deposição e recolha de resíduos em cidades mais eficientes.</p><Link className="button" href={`/news?lang=${locale}`}>Ver notícias</Link></div></section><section className="container section"><div className="section-head"><h2>Últimas notícias</h2><Link href={`/news?lang=${locale}`}>Ver todas</Link></div>{latest.docs.length ? <div className="news-grid">{latest.docs.map((item: any) => <NewsCard key={item.id} item={item} locale={locale}/>)}</div> : <p className="empty">Ainda não existem notícias publicadas.</p>}</section></main><Footer/></>
}
