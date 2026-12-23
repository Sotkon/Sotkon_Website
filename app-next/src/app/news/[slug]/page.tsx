import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { Footer, Header } from '@/components/SiteChrome'
import { NewsCard } from '@/components/NewsCard'
import { formatDate, getArticle, getDraftArticle, getNews, isTranslated } from '@/lib/news'
import { supportedLocales, type Locale } from '@/lib/i18n'
export const dynamic = 'force-dynamic'
const base = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
type ArticlePageProps = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ lang?: string; preview?: string }>
}

function articleLocale(lang?: string): Locale {
  return supportedLocales.includes(lang as Locale) ? lang as Locale : 'pt'
}

export async function generateMetadata({ params, searchParams }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params
  const { lang, preview } = await searchParams
  if (preview === 'true') return { title: 'Pré-visualização', robots: { index: false, follow: false } }

  const article = await getArticle(slug, articleLocale(lang))
  if (!article) return {}
  const title = article.seoTitle || article.title
  const description = article.seoDescription || article.summary
  const socialImage = article.socialImage
  const imageURL = socialImage && typeof socialImage === 'object' ? socialImage.url : null
  return {
    title,
    description,
    alternates: { canonical: `${base}/news/${encodeURIComponent(slug)}` },
    openGraph: { type: 'article', title, description, images: imageURL ? [imageURL] : [] },
  }
}

export default async function Article({ params, searchParams }: ArticlePageProps) { const { slug }=await params; const { lang='pt', preview }=await searchParams; const isPreview = preview === 'true'; const locale=articleLocale(lang); const article = await (isPreview ? getDraftArticle(slug, locale) : getArticle(slug, locale)); if(!article) notFound(); const image:any=typeof article.featuredImage==='object'?article.featuredImage:null; const related=isPreview ? [] : (await getNews(locale,4)).docs.filter((x)=>x.id!==article.id).slice(0,3); const translated=isTranslated(article)
 const schema={ '@context':'https://schema.org','@type':'NewsArticle',headline:article.title,datePublished:article.publishedAt,dateModified:article.updatedAt,description:article.summary,mainEntityOfPage:`${base}/news/${article.slug}` }
 return <><Header locale={locale}/><main><article className="article">{isPreview && <div className="missing"><strong>Pré-visualização privada.</strong> Esta versão pode conter alterações ainda não publicadas.</div>}<Link className="breadcrumb" href={`/news?lang=${locale}`}>Notícias / {article.category}</Link>{!translated && <div className="missing"><strong>Tradução em falta.</strong> Esta notícia foi publicada, mas ainda não tem conteúdo completo neste idioma.</div>}<header><p className="eyebrow">{article.category} <span>·</span> {formatDate(article.publishedAt ?? undefined,locale)}</p><h1>{article.title}</h1><p className="lead">{article.summary}</p></header>{image?.url && <div className="article-image"><Image unoptimized src={image.url} alt={image.alt||article.title} fill priority sizes="(max-width: 900px) 100vw, 900px"/></div>}{translated && article.content ? <div className="rich"><RichText data={article.content}/></div> : null}<p><Link className="button" href={`/news?lang=${locale}`}>Regressar às notícias</Link></p>{!isPreview && <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g, '\\u003c')}}/>}</article>{related.length>0 && <section className="related"><div className="container"><div className="section-head"><h2>Mais notícias</h2></div><div className="news-grid">{related.map((item:any)=><NewsCard key={item.id} item={item} locale={locale}/>)}</div></div></section>}</main><Footer/></>
}
