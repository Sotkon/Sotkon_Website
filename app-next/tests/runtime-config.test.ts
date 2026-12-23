import { describe, expect, it } from 'vitest'
import { requireRuntimeConfig } from '../src/lib/runtime-config'

const local = { NODE_ENV: 'production', DATABASE_URI: 'postgresql://localhost/test', PAYLOAD_SECRET: 'synthetic-only-for-the-config-test' }
const storage = {
  AZURE_STORAGE_CONNECTION_STRING: 'synthetic-storage-setting',
  AZURE_STORAGE_CONTAINER_NAME: 'media',
  AZURE_STORAGE_BASE_URL: 'https://storage.example.test',
}

describe('standalone runtime settings', () => {
  it('accepts a disposable local runtime without cloud settings', () => {
    expect(() => requireRuntimeConfig(local)).not.toThrow()
  })

  it('requires both the database and a real secret', () => {
    expect(() => requireRuntimeConfig({ NODE_ENV: 'production' })).toThrow(/DATABASE_URI, PAYLOAD_SECRET/)
    expect(() => requireRuntimeConfig({ ...local, PAYLOAD_SECRET: 'development-only-change-me' })).toThrow(/PAYLOAD_SECRET/)
  })

  it.each(['WEBSITE_SITE_NAME', 'WEBSITE_INSTANCE_ID'])('requires Blob on Azure (%s)', (marker) => {
    expect(() => requireRuntimeConfig({ ...local, [marker]: 'synthetic' })).toThrow(/AZURE_STORAGE_CONNECTION_STRING/)
    expect(() => requireRuntimeConfig({ ...local, ...storage, [marker]: 'synthetic' })).not.toThrow()
  })

  it('rejects partial Blob configuration even outside Azure without printing its value', () => {
    const invalid = { ...local, AZURE_STORAGE_CONNECTION_STRING: 'value-not-for-logs' }
    expect(() => requireRuntimeConfig(invalid)).toThrow(/^Invalid or missing Sotkon runtime settings: AZURE_STORAGE_CONTAINER_NAME, AZURE_STORAGE_BASE_URL$/)
  })
})
