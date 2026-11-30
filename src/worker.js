import { Client } from 'pg'
import './database/postgres.js'
import { createApp } from './app.js'
import { GeoRepository } from './modules/geo/geo.repository.js'
import { errorResponse } from './shared/api-response.js'

export default {
  async fetch(request, env, executionContext) {
    const client = new Client({ connectionString: env.HYPERDRIVE.connectionString })

    try {
      await client.connect()
      const app = createApp(new GeoRepository(client))
      return await app.fetch(request, env, executionContext)
    } catch (error) {
      console.error(error)
      return Response.json(errorResponse(error), { status: 500 })
    } finally {
      await client.end().catch(() => undefined)
    }
  },
}
