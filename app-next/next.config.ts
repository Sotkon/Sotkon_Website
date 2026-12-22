import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'standalone',
  images: { remotePatterns: [] },
  serverExternalPackages: ['payload', '@payloadcms/db-postgres', '@payloadcms/storage-azure', 'drizzle-kit', 'esbuild'],
}

export default nextConfig
