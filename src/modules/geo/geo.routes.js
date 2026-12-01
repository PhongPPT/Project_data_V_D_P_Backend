import { Hono } from 'hono'
import { list, pagination, validId } from './geo.service.js'

const MAX_SEARCH_QUERY_LENGTH = 100

export function createGeoRoutes(repository) {
  const routes = new Hono()

  routes.get('/provinces', async (c) => {
    const { page, limit } = pagination(new URL(c.req.url).searchParams)
    return c.json(await list(repository.fetchProvinces.bind(repository), page, limit))
  })

  routes.get('/search', async (c) => {
    const query = c.req.query('q')?.trim() ?? ''
    if (query.length < 2) return c.json({ status: 0, data: null, error: 'Search query must contain at least 2 characters' }, 400)
    if (query.length > MAX_SEARCH_QUERY_LENGTH) return c.json({ status: 0, data: null, error: `Search query must not exceed ${MAX_SEARCH_QUERY_LENGTH} characters` }, 400)
    const { page, limit } = pagination(new URL(c.req.url).searchParams)
    return c.json(await list((searchLimit, offset) => repository.searchLocations(query, searchLimit, offset), page, limit))
  })

  routes.get('/provinces/:id/districts', async (c) => {
    const id = c.req.param('id')
    if (!validId(id)) return invalidId(c, 'province')
    const { page, limit } = pagination(new URL(c.req.url).searchParams)
    return c.json(await list(repository.fetchDistrictsByProvince.bind(repository, Number(id)), page, limit))
  })

  routes.get('/districts/:id/villages', async (c) => {
    const id = c.req.param('id')
    if (!validId(id)) return invalidId(c, 'district')
    const { page, limit } = pagination(new URL(c.req.url).searchParams)
    return c.json(await list(repository.fetchVillagesByDistrict.bind(repository, Number(id)), page, limit))
  })

  return routes
}

function invalidId(c, resource) {
  return c.json({ status: 0, data: null, error: `Invalid ${resource} ID` }, 400)
}
