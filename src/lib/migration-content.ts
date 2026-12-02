import { sql } from '@payloadcms/db-postgres'
import type { MigrateUpArgs } from '@payloadcms/db-postgres'
import { getTableColumns, getTableName, type Table } from '@payloadcms/db-postgres/drizzle'

type Args = Pick<MigrateUpArgs, 'db' | 'payload'>

/**
 * Whether the database already has every table and column the CURRENT Pages
 * config reads and writes, i.e. whether it's safe for a migration to create or
 * delete a page through the Payload local API.
 *
 * Migrations replay against today's config. On a fresh database, a migration
 * that seeds a page runs before later migrations have created the tables for
 * blocks added since, and the local API (which joins every block table) fails.
 * That can't be caught and skipped: Payload rolls back the whole migration
 * transaction when a local API call errors. So check up front, and skip the
 * content step instead (seed pages are content; production created them when
 * the migration first ran against a matching schema).
 */
export async function pagesSchemaReady({ db, payload }: Args): Promise<boolean> {
  const tables = Object.values((payload.db as unknown as { tables: Record<string, Table> }).tables)
    .map((table) => ({ name: getTableName(table), table }))
    .filter(({ name }) => name === 'pages' || name.startsWith('pages_') || name.startsWith('_pages_'))

  const { rows } = await db.execute(sql`
    SELECT table_name, column_name
    FROM information_schema.columns
    WHERE table_schema = current_schema()
      AND (table_name = 'pages' OR table_name LIKE 'pages\\_%' OR table_name LIKE '\\_pages\\_%')
  `)
  const existing = new Set(
    (rows as { table_name: string; column_name: string }[]).map(
      (r) => `${r.table_name}.${r.column_name}`,
    ),
  )

  const missing = tables.flatMap(({ name, table }) =>
    Object.values(getTableColumns(table))
      .map((column) => `${name}.${column.name}`)
      .filter((key) => !existing.has(key)),
  )
  if (missing.length) {
    payload.logger.warn(
      `Pages schema is behind the current config (${missing.length} columns missing, e.g. ${missing[0]}); skipping page content (normal when replaying migrations on a fresh database).`,
    )
  }
  return missing.length === 0
}
