import type { CollectionConfig } from 'payload'
import { articlePreviewPath } from '../lib/article-preview-path'
const editorOrAdmin = ({ req }: any) => Boolean(req.user)
export const News: CollectionConfig = {
  slug: 'news', admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'publishedAt', '_status'],
    preview: (doc, { locale }) => articlePreviewPath(doc.slug, locale),
  },
  versions: { drafts: { autosave: true, schedulePublish: true }, maxPerDoc: 30 },
  hooks: { beforeChange: [({ data, originalDoc }) => {
    if (originalDoc?._status === 'published' && data.slug && data.slug !== originalDoc.slug) data.slug = originalDoc.slug
    return data
  }] },
  access: {
    read: ({ req }) => req.user ? true : { _status: { equals: 'published' } },
    create: editorOrAdmin, update: editorOrAdmin, delete: ({ req }) => req.user?.role === 'admin',
  },
  fields: [
    { name: 'demoContent', type: 'checkbox', defaultValue: true, admin: { readOnly: true, description: 'Conteúdo demonstrativo — não representa um anúncio real.' } },
    { name: 'title', type: 'text', required: true, localized: true },
    { name: 'slug', type: 'text', required: true, unique: true, index: true, admin: { description: 'Definido na primeira publicação; não alterar depois.' } },
    { name: 'summary', type: 'textarea', required: true, localized: true },
    { name: 'content', type: 'richText', localized: true },
    { name: 'featuredImage', type: 'upload', relationTo: 'media', required: true },
    { name: 'gallery', type: 'array', fields: [{ name: 'image', type: 'upload', relationTo: 'media', required: true }] },
    { name: 'category', type: 'select', required: true, options: ['Inovação urbana', 'Operação', 'Tecnologia', 'Sustentabilidade'] },
    { name: 'author', type: 'relationship', relationTo: 'users' },
    { name: 'publishedAt', type: 'date' }, { name: 'featured', type: 'checkbox', defaultValue: false },
    { name: 'seoTitle', type: 'text', localized: true }, { name: 'seoDescription', type: 'textarea', localized: true },
    { name: 'socialImage', type: 'upload', relationTo: 'media' },
  ],
}
