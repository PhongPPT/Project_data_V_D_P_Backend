import pg from 'pg'

// Keep the numeric coordinate fields compatible with the former Go API.
pg.types.setTypeParser(1700, Number)

export function createPostgresPool(config) {
  return new pg.Pool(config)
}
