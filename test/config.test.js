import test from 'node:test'
import assert from 'node:assert/strict'
import { databaseConfig } from '../src/config/environment.js'

test('uses a TLS Supabase connection URL', () => {
  assert.deepEqual(databaseConfig({ DATABASE_URL: 'postgresql://user:password@db.example.com:6543/postgres' }), {
    connectionString: 'postgresql://user:password@db.example.com:6543/postgres',
    ssl: { rejectUnauthorized: false },
  })
})

test('requires Supabase connection configuration', () => {
  assert.throws(() => databaseConfig({}), /DATABASE_URL is required/)
})
