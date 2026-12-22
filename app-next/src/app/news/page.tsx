import { Footer, Header } from '@/components/SiteChrome'
import { NewsCard } from '@/components/NewsCard'
import { getNews } from '@/lib/news'
import { supportedLocales, type Locale } from '@/lib/i18n'
export const dynamic = 'force-dynamic'
export default async function NewsPage({ searchParams }: { searchParams: Promise<{ lang?: string, page?: string }> }) {
 const query = await searchParams; const locale = (supportedLocales.includes(query.lang as Locale) ? query.lang : 'pt') as Locale; const page = Math.max(1, Number(query.page || 1)); const results = await getNews(locale, 6, page)
 return <><Header locale={locale}/><main><section className="page-hero"><div className="container"><p className="kicker">Media</p><h1>Notícias</h1><p>Perspetivas demonstrativas sobre tecnologia, operação e integração urbana.</p></div></section><section className="container section">{results.docs.length ? <><div className="news-grid">{results.docs.map((item: any) => <NewsCard key={item.id} item={item} locale={locale}/>)}</div><nav className="pagination" aria-label="Paginação">{Array.from({ length: results.totalPages }, (_, index) => { const n=index+1; return n===page?<span className="active" key={n}>{n}</span>:<a key={n} href={`?lang=${locale}&page=${n}`}>{n}</a>})}</nav></> : <div className="empty"><h2>Sem notícias neste idioma</h2><p>Não foram encontradas notícias publicadas ou as traduções ainda não estão disponíveis.</p></div>}</section></main><Footer/></>
}
