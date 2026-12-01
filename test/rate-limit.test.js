import test from 'node:test'
import assert from 'node:assert/strict'
import { rateLimitResponse } from '../src/shared/rate-limit.js'

test('allows requests accepted by the Cloudflare rate-limit binding', async () => {
  const limiter = { limit: async ({ key }) => {
    assert.equal(key, '203.0.113.7')
    return { success: true }
  } }
  const response = await rateLimitResponse(new Request('https://api.example.test/api/v1/provinces', {
    headers: { 'CF-Connecting-IP': '203.0.113.7' },
  }), limiter)
  assert.equal(response, null)
})

test('returns a CORS-enabled 429 response when the rate limit is exceeded', async () => {
  const limiter = { limit: async () => ({ success: false }) }
  const response = await rateLimitResponse(new Request('https://api.example.test/api/v1/provinces'), limiter)
  assert.equal(response.status, 429)
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), '*')
  assert.equal(response.headers.get('Retry-After'), '60')
  assert.deepEqual(await response.json(), {
    status: 0,
    data: null,
    error: 'Too Many Requests. Please try again in a minute.',
  })
})

test('allows the request when the rate-limit binding is unavailable', async () => {
  const logs = []
  const response = await rateLimitResponse(
    new Request('https://api.example.test/api/v1/provinces'),
    { limit: async () => { throw new Error('binding unavailable') } },
    (...args) => logs.push(args),
  )
  assert.equal(response, null)
  assert.equal(logs.length, 1)
  assert.equal(logs[0][0], 'Rate limiter unavailable; allowing request.')
})
