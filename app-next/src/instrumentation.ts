export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { requireRuntimeConfig } = await import('./lib/runtime-config')
    try {
      requireRuntimeConfig(process.env)
    } catch (error) {
      // Next can keep the listener alive after a rejected instrumentation hook.
      console.error(error instanceof Error ? error.message : 'Invalid Sotkon runtime settings')
      process.exit(1)
    }
  }
}
