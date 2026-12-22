import pg from 'pg'

const targetHost = 'euw-pg-sotkonweb.postgres.database.azure.com'
const expectedDatabase = 'sotkonweb'
const expectedRole = 'sotkonweb_migrator'
const options = process.argv.slice(2)
const localTest = options.includes('--local-test')

async function main() {
  if (options.some((arg) => arg !== '--local-test')) {
    throw new Error('Unsupported option')
  }

  const uri = process.env.SOTKONWEB_MIGRATION_DATABASE_URI
  if (!uri) throw new Error('Missing migration connection setting')

  const target = new URL(uri)
  const hostAllowed = localTest ? target.hostname === '127.0.0.1' : target.hostname === targetHost
  // Permit no URI overrides for host, database, TLS or role.
  const allowedParams = localTest ? [] : ['sslmode']
  if (
    target.protocol !== 'postgresql:' ||
    !hostAllowed ||
    (!localTest && target.port && target.port !== '5432') ||
    target.pathname !== '/' + expectedDatabase ||
    decodeURIComponent(target.username) !== expectedRole ||
    !target.password ||
    target.hash ||
    [...target.searchParams.keys()].some((key) => !allowedParams.includes(key)) ||
    (!localTest &&
      (target.searchParams.getAll('sslmode').length !== 1 ||
        target.searchParams.get('sslmode') !== 'verify-full'))
  ) {
    throw new Error('Connection does not match the permitted migration target')
  }

  const client = new pg.Client({
    connectionString: uri,
    connectionTimeoutMillis: 8000,
  })
  let connected = false
  let stage = 'database connection'
  try {
    await client.connect()
    connected = true
    stage = 'database and role check'
    const { rows: [scope] } = await client.query(
      "select current_database() as db, current_user as role, has_schema_privilege(current_user, 'public', 'CREATE') as can_create",
    )
    if (scope.db !== expectedDatabase || scope.role !== expectedRole || !scope.can_create) {
      throw new Error('Incorrect database or migration privileges')
    }
    console.log('Target database, migration role and schema permissions verified.')
    console.log('Check only: no migration applied.')
  } catch {
    throw new Error('Failed at: ' + stage)
  } finally {
    if (connected) await client.end()
  }
}

main().catch((error) => {
  const allowed = /^(Unsupported option|Missing migration connection setting|Connection does not match the permitted migration target|Failed at: (database connection|database and role check))$/
  console.error(allowed.test(error.message) ? error.message : 'Migration preflight failed.')
  process.exitCode = 1
})
