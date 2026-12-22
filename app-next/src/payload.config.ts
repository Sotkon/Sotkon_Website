import { postgresAdapter } from '@payloadcms/db-postgres'
import { azureStorage } from '@payloadcms/storage-azure'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { buildConfig } from 'payload'
import path from 'node:path'
import sharp from 'sharp'
import { Users } from './collections/Users'
import { News } from './collections/News'
import { Media } from './collections/Media'

const azureEnabled = Boolean(process.env.AZURE_STORAGE_CONNECTION_STRING && process.env.AZURE_STORAGE_CONTAINER_NAME)

export default buildConfig({
  admin: { user: Users.slug, importMap: { baseDir: path.resolve(process.cwd(), 'src') }, livePreview: { url: ({ data }) => `${process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'}/news/${data?.slug}?preview=true` } },
  collections: [Users, News, Media],
  localization: { locales: ['pt', 'en', 'fr', 'es', 'ro'], defaultLocale: 'pt', fallback: false },
  editor: lexicalEditor(),
  sharp,
  secret: process.env.PAYLOAD_SECRET || 'development-only-change-me',
  db: postgresAdapter({ pool: { connectionString: process.env.DATABASE_URI || '' }, push: process.env.NODE_ENV !== 'production' }),
  plugins: azureEnabled ? [azureStorage({
    collections: { media: true },
    allowContainerCreate: false,
    baseURL: process.env.AZURE_STORAGE_BASE_URL || '',
    connectionString: process.env.AZURE_STORAGE_CONNECTION_STRING!,
    containerName: process.env.AZURE_STORAGE_CONTAINER_NAME!,
  })] : [],
  typescript: { outputFile: 'src/payload-types.ts' },
})
