import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { createRateLimit } from './middleware/rate-limit.js'
import { createGeoRoutes } from './modules/geo/geo.routes.js'
import { errorResponse } from './shared/api-response.js'

export function createApp(repository, { rateLimit = true } = {}) {
  const app = new Hono()
  app.use('*', cors({ origin: '*', allowHeaders: ['Origin', 'Content-Type', 'Accept'] }))

  if (rateLimit) app.use('*', createRateLimit())
  app.route('/api/v1', createGeoRoutes(repository))

  app.onError((error, c) => {
    console.error(error)
    return c.json(errorResponse(error), 500)
  })
  app.notFound((c) => c.json({ status: 0, data: null, error: 'Not Found' }, 404))
  return app
}
