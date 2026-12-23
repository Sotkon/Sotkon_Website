const azureSettings = [
  'AZURE_STORAGE_CONNECTION_STRING',
  'AZURE_STORAGE_CONTAINER_NAME',
  'AZURE_STORAGE_BASE_URL',
] as const

export function requireRuntimeConfig(env: NodeJS.ProcessEnv) {
  if (env.NODE_ENV !== 'production') return

  // App Service injects these even when its application settings are incomplete.
  // Local production builds/tests intentionally use disposable PostgreSQL and disk.
  const azure = Boolean(env.WEBSITE_SITE_NAME || env.WEBSITE_INSTANCE_ID)
  const usesBlob = azure || azureSettings.some((name) => Boolean(env[name]?.trim()))
  const required = ['DATABASE_URI', 'PAYLOAD_SECRET', ...(usesBlob ? azureSettings : [])]
  const invalid = required.filter((name) => !env[name]?.trim())

  if (env.PAYLOAD_SECRET?.trim() === 'development-only-change-me') invalid.push('PAYLOAD_SECRET')
  if (invalid.length) {
    throw new Error(`Invalid or missing Sotkon runtime settings: ${[...new Set(invalid)].join(', ')}`)
  }
}
