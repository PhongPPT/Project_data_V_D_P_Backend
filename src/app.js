import { readFileSync } from 'node:fs'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { errorResponse, list, pagination, validId } from './geo-service.js'

const openApi = readFileSync(new URL('../docs/openapi.json', import.meta.url), 'utf8')

const scalarHtml = `<!doctype html><html><head><title>Laos Geo API Docs</title><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><script id="api-reference" data-url="/openapi.json"></script><script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference"></script></body></html>`

export function createApp(repository, { rateLimit = true } = {}) {
  const app = new Hono()
  app.use('*', cors({ origin: '*', allowHeaders: ['Origin', 'Content-Type', 'Accept'] }))

  if (rateLimit) app.use('*', inMemoryRateLimit())

  app.get('/openapi.json', (c) => c.body(openApi, 200, { 'Content-Type': 'application/json; charset=utf-8' }))
  app.get('/reference', (c) => c.html(scalarHtml))
  app.get('/docs', (c) => c.html(scalarHtml))

  app.get('/api/v1/provinces', async (c) => {
    const { page, limit } = pagination(new URL(c.req.url).searchParams)
    return c.json(await list(repository.fetchProvinces.bind(repository), page, limit))
  })

  app.get('/api/v1/provinces/:id/districts', async (c) => {
    const id = c.req.param('id')
    if (!validId(id)) return invalidId(c, 'province')
    const { page, limit } = pagination(new URL(c.req.url).searchParams)
    return c.json(await list(repository.fetchDistrictsByProvince.bind(repository, Number(id)), page, limit))
  })

  app.get('/api/v1/districts/:id/villages', async (c) => {
    const id = c.req.param('id')
    if (!validId(id)) return invalidId(c, 'district')
    const { page, limit } = pagination(new URL(c.req.url).searchParams)
    return c.json(await list(repository.fetchVillagesByDistrict.bind(repository, Number(id)), page, limit))
  })

  app.onError((error, c) => c.json(errorResponse(error), 500))
  app.notFound((c) => c.json({ status: 0, data: null, error: 'Not Found' }, 404))
  return app
}

function invalidId(c, resource) {
  return c.json({ status: 0, data: null, error: `Invalid ${resource} ID` }, 400)
}

function inMemoryRateLimit(max = 100, windowMs = 60_000) {
  const requests = new Map()
  return async (c, next) => {
    // Match Fiber's IP-based limiting without trusting a client-supplied header.
    const key = c.env?.incoming?.socket?.remoteAddress ?? 'unknown'
    const now = Date.now()
    const record = requests.get(key)
    const active = !record || now - record.startedAt >= windowMs ? { startedAt: now, count: 0 } : record
    active.count += 1
    requests.set(key, active)
    if (active.count > max) return c.json({ error: 'Too Many Requests. Please wait a minute.' }, 429)
    await next()
  }
}
