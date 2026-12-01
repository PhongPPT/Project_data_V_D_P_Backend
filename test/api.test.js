import test from 'node:test'
import assert from 'node:assert/strict'
import { createApp } from '../src/app.js'

const repository = {
  async fetchProvinces(limit, offset) {
    return { rows: [{ id: 1, name: 'ນະຄອນຫລວງວຽງຈັນ', name_en: 'Vientiane capital', lat: 17.9757, lng: 102.6331 }].slice(offset, offset + limit), total: 1 }
  },
  async fetchDistrictsByProvince(id, limit, offset) {
    assert.equal(id, 1)
    return { rows: [{ id: 101, province_id: 1 }].slice(offset, offset + limit), total: 1 }
  },
  async fetchVillagesByDistrict(id, limit, offset) {
    assert.equal(id, 101)
    return { rows: [{ id: 10101, district_id: 101 }].slice(offset, offset + limit), total: 1 }
  },
  async searchLocations(query, limit, offset) {
    assert.equal(query, 'vien')
    return { rows: [{ id: 1, type: 'province', name: 'ວຽງຈັນ', name_en: 'Vientiane' }].slice(offset, offset + limit), total: 1 }
  },
}

const app = createApp(repository)

test('preserves the province API response contract and pagination defaults', async () => {
  const response = await app.request('http://example.test/api/v1/provinces')
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), {
    status: 1,
    data: { list_data: [{ id: 1, name: 'ນະຄອນຫລວງວຽງຈັນ', name_en: 'Vientiane capital', lat: 17.9757, lng: 102.6331 }], pagination: { current_page: 1, current_page_total_item: 1, total_items: 1, total_page: 1 } },
    error: null,
  })
})

test('keeps nested routes and clamps pagination', async () => {
  const response = await app.request('http://example.test/api/v1/provinces/1/districts?page=0&limit=1000')
  const body = await response.json()
  assert.equal(response.status, 200)
  assert.equal(body.data.pagination.current_page, 1)
  assert.equal(body.data.pagination.total_page, 1)
})

test('rejects invalid resource IDs with the original error envelope', async () => {
  const response = await app.request('http://example.test/api/v1/districts/not-a-number/villages')
  assert.equal(response.status, 400)
  assert.deepEqual(await response.json(), { status: 0, data: null, error: 'Invalid district ID' })
})

test('searches provinces, districts, and villages through one endpoint', async () => {
  const response = await app.request('http://example.test/api/v1/search?q=vien&limit=5')
  assert.equal(response.status, 200)
  const body = await response.json()
  assert.equal(body.status, 1)
  assert.equal(body.data.list_data[0].type, 'province')
})

test('rejects overly long search queries and bounds pagination depth', async () => {
  const tooLongQuery = 'a'.repeat(101)
  const invalidSearch = await app.request(`http://example.test/api/v1/search?q=${tooLongQuery}`)
  assert.equal(invalidSearch.status, 400)
  assert.deepEqual(await invalidSearch.json(), { status: 0, data: null, error: 'Search query must not exceed 100 characters' })

  const deepPage = await app.request('http://example.test/api/v1/provinces?page=999999')
  const body = await deepPage.json()
  assert.equal(body.data.pagination.current_page, 1000)
})

test('returns the standard not-found response for unknown routes', async () => {
  const response = await app.request('http://example.test/docs')
  assert.equal(response.status, 404)
  assert.deepEqual(await response.json(), { status: 0, data: null, error: 'Not Found' })
})
