import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users', admin: { useAsTitle: 'name' }, auth: { verify: false },
  access: {
    create: ({ req }) => req.user?.role === 'admin',
    read: ({ req }) => req.user?.role === 'admin',
    update: ({ req }) => req.user?.role === 'admin',
    delete: ({ req }) => req.user?.role === 'admin',
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'role', type: 'select', required: true, defaultValue: 'editor', options: ['admin', 'editor'], saveToJWT: true },
  ],
}
