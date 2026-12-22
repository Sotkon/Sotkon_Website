import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
// A primeira migração é gerada por `npm run migrate:create initial` depois do primeiro arranque local.
// O ambiente de desenvolvimento usa o schema push do adaptador Postgres.
export const migrations: { up: (args: MigrateUpArgs) => Promise<void>; down: (args: MigrateDownArgs) => Promise<void> }[] = []
