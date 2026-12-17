import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const sqlDir = join(__dirname, '..', '..', 'sql');

/** Creates a fresh in-memory SQLite database with the billing schema and clean seed data. */
export function createBillingDb(): DatabaseSync {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec(readFileSync(join(sqlDir, 'schema.sql'), 'utf8'));
  db.exec(readFileSync(join(sqlDir, 'seed.sql'), 'utf8'));
  return db;
}

/** Runs a query and returns all rows. */
export function rows<T = Record<string, unknown>>(db: DatabaseSync, sql: string, ...params: Array<string | number>): T[] {
  return db.prepare(sql).all(...params) as T[];
}
