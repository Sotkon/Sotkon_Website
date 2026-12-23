import type { NextConfig } from 'next'
import { fileURLToPath } from 'node:url'

const appRoot = fileURLToPath(new URL('.', import.meta.url))

const nextConfig: NextConfig = {
  output: 'standalone',
  outputFileTracingRoot: appRoot,
  turbopack: { root: appRoot },
  images: { localPatterns: [], remotePatterns: [] },
  serverExternalPackages: ['payload', '@payloadcms/db-postgres', '@payloadcms/storage-azure', 'drizzle-kit', 'esbuild'],
}

export default nextConfig
