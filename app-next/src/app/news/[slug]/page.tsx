import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { Footer, Header } from '@/components/SiteChrome'
import { NewsCard } from '@/components/NewsCard'
import { formatDate, getArticle, getNews, isTranslated } from '@/lib/news'
import { supportedLocales, type Locale } from '@/lib/i18n'
export const dynamic = 'force-dynamic'
const base = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
export async function generateMetadata({ params, searchParams }: any): Promise<Metadata> { const { slug }=await params; const { lang='pt' }=await searchParams; const article:any=await getArticle(slug, lang); if(!article) return {}; return { title: article.seoTitle || article.title, description: article.seoDescription || article.summary, alternates: { canonical: `${base}/news/${slug}` }, openGraph: { type:'article', title: article.seoTitle || article.title, description: article.seoDescription || article.summary, images: typeof article.socialImage==='object' ? [article.socialImage.url] : [] } } }
export default async function Article({ params, searchParams }: any) { const { slug }=await params; const { lang='pt' }=await searchParams; const locale=(supportedLocales.includes(lang as Locale)?lang:'pt') as Locale; const article:any=await getArticle(slug, locale); if(!article) notFound(); const image:any=typeof article.featuredImage==='object'?article.featuredImage:null; const all=await getNews(locale,4); const related=all.docs.filter((x:any)=>x.id!==article.id).slice(0,3); const translated=isTranslated(article)
 const schema={ '@context':'https://schema.org','@type':'NewsArticle',headline:article.title,datePublished:article.publishedAt,dateModified:article.updatedAt,description:article.summary,mainEntityOfPage:`${base}/news/${article.slug}` }
 return <><Header locale={locale}/><main><article className="article"><Link className="breadcrumb" href={`/news?lang=${locale}`}>Notícias / {article.category}</Link>{!translated && <div className="missing"><strong>Tradução em falta.</strong> Esta notícia foi publicada, mas ainda não tem conteúdo completo neste idioma.</div>}<header><p className="eyebrow">{article.category} <span>·</span> {formatDate(article.publishedAt,locale)}</p><h1>{article.title}</h1><p className="lead">{article.summary}</p></header>{image?.url && <div className="article-image"><Image src={image.url} alt={image.alt||article.title} fill priority sizes="(max-width: 900px) 100vw, 900px"/></div>}{translated && article.content ? <div className="rich"><RichText data={article.content}/></div> : null}<p><Link className="button" href={`/news?lang=${locale}`}>Regressar às notícias</Link></p><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/></article>{related.length>0 && <section className="related"><div className="container"><div className="section-head"><h2>Mais notícias</h2></div><div className="news-grid">{related.map((item:any)=><NewsCard key={item.id} item={item} locale={locale}/>)}</div></div></section>}</main><Footer/></>
}
