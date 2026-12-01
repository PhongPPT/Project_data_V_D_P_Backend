import { Client } from 'pg'
import './database/postgres.js'
import { createApp } from './app.js'
import { GeoRepository } from './modules/geo/geo.repository.js'
import { errorResponse } from './shared/api-response.js'
import { rateLimitResponse } from './shared/rate-limit.js'

export default {
  async fetch(request, env, executionContext) {
    let client

    try {
      const limitedResponse = await rateLimitResponse(request, env.API_RATE_LIMITER)
      if (limitedResponse) return limitedResponse

      client = new Client({
        connectionString: env.HYPERDRIVE.connectionString,
        connectionTimeoutMillis: 5_000,
        query_timeout: 5_000,
        statement_timeout: 5_000,
      })
      await client.connect()
      const app = createApp(new GeoRepository(client))
      return await app.fetch(request, env, executionContext)
    } catch (error) {
      console.error(error)
      return Response.json(errorResponse(error), { status: 500 })
    } finally {
      await client?.end().catch(() => undefined)
    }
  },
}
