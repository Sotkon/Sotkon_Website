import type { Access, CollectionConfig } from 'payload'
const editorOrAdmin = ({ req }: any) => Boolean(req.user)
// Public readers can fetch a file only through the CMS and only while a
// published version references its media record. Don't consult draft versions.
const readMedia: Access = async ({ data, isReadingStaticFile, req }) => {
  if (req.user) return true
  const filename = data?.filename
  if (!isReadingStaticFile || typeof filename !== 'string') return false

  const media = await req.payload.db.findOne({
    collection: 'media', req,
    where: { or: [{ filename: { equals: filename } }, { 'sizes.card.filename': { equals: filename } }] },
  })
  if (!media) return false

  const published = await req.payload.find({
    collection: 'news', req, overrideAccess: false, draft: false,
    depth: 0, select: {}, limit: 1, pagination: false,
    where: {
      _status: { equals: 'published' },
      or: [
        { featuredImage: { equals: media.id } },
        { socialImage: { equals: media.id } },
        { 'gallery.image': { equals: media.id } },
      ],
    },
  })
  return published.docs.length > 0 ? { id: { equals: media.id } } : false
}

export const Media: CollectionConfig = {
  slug: 'media', admin: { useAsTitle: 'alt' },
  access: { read: readMedia, create: editorOrAdmin, update: editorOrAdmin, delete: ({ req }) => req.user?.role === 'admin' },
  upload: {
    staticDir: 'uploads',
    modifyResponseHeaders: ({ headers }) => {
      headers.set('Cache-Control', 'private, no-store')
      return headers
    },
    imageSizes: [{ name: 'card', width: 900, height: 600, position: 'centre' }] },
  fields: [
    { name: 'alt', type: 'text', required: true, localized: true },
    { name: 'caption', type: 'text' },
    { name: 'credits', type: 'text' },
  ],
}
