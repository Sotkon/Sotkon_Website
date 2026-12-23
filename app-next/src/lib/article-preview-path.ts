export function articlePreviewPath(slug: unknown, locale?: string) {
  if (typeof slug !== 'string' || !slug) return null
  return `/news/${encodeURIComponent(slug)}?${new URLSearchParams({ preview: 'true', lang: locale || 'pt' })}`
}
