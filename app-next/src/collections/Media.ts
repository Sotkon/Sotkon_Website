import type { CollectionConfig } from 'payload'
const editorOrAdmin = ({ req }: any) => Boolean(req.user)
export const Media: CollectionConfig = {
  slug: 'media', admin: { useAsTitle: 'alt' },
  access: { read: () => true, create: editorOrAdmin, update: editorOrAdmin, delete: ({ req }) => req.user?.role === 'admin' },
  upload: { staticDir: 'public/media', imageSizes: [{ name: 'card', width: 900, height: 600, position: 'centre' }] },
  fields: [
    { name: 'alt', type: 'text', required: true, localized: true },
    { name: 'caption', type: 'text' },
    { name: 'credits', type: 'text' },
  ],
}
