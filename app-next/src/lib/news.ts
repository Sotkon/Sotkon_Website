import config from '@payload-config'
import { getPayload } from 'payload'
import { headers } from 'next/headers'
import { cache } from 'react'
import type { Locale } from './i18n'
export type { Locale } from './i18n'

export async function getNews(locale: Locale = 'pt', limit = 12, page = 1) {
  const payload = await getPayload({ config })
  return payload.find({ collection: 'news', locale, fallbackLocale: false, where: { _status: { equals: 'published' } }, sort: '-publishedAt', limit, page, depth: 2 })
}
export async function getArticle(slug: string, locale: Locale) {
  const payload = await getPayload({ config })
  const result = await payload.find({ collection: 'news', locale, fallbackLocale: false, where: { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] }, limit: 1, depth: 2 })
  return result.docs[0] || null
}
export const getDraftArticle = cache(async (slug: string, locale: Locale) => {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })
  if (user?.role !== 'admin' && user?.role !== 'editor') return null

  const result = await payload.find({
    collection: 'news', user, overrideAccess: false, draft: true,
    locale, fallbackLocale: false, where: { slug: { equals: slug } }, limit: 1, depth: 2,
  })
  return result.docs[0] || null
})
export function isTranslated(article: any) { return Boolean(article?.title && article?.summary && article?.content) }
export function formatDate(value: string | undefined, locale: Locale) { return value ? new Intl.DateTimeFormat(locale === 'pt' ? 'pt-PT' : locale, { day: '2-digit', month: 'long', year: 'numeric' }).format(new Date(value)) : '' }
