import { serve } from '@hono/node-server'
import { createApp } from './app.js'
import { databaseConfig, port } from './config.js'
import { createPool, GeoRepository } from './repository.js'

const pool = createPool(databaseConfig())
const app = createApp(new GeoRepository(pool))

const server = serve({ fetch: app.fetch, port }, () => {
  console.log(`Server is running on :${port}`)
})

async function shutdown() {
  server.close()
  await pool.end()
}

process.once('SIGINT', shutdown)
process.once('SIGTERM', shutdown)
