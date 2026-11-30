import { databaseConfig } from '../src/config/environment.js'
import { createPostgresPool } from '../src/database/postgres.js'

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const pool = createPostgresPool(databaseConfig())

async function coordinates(query) {
  const url = new URL('https://nominatim.openstreetmap.org/search')
  url.search = new URLSearchParams({ q: query, format: 'json', limit: '1' })
  const response = await fetch(url, { headers: { 'User-Agent': 'LaosGeoProject/1.0 (Contact: laosgeo.developer@gmail.com)', 'Accept-Language': 'en-US,en;q=0.9,lo;q=0.8' }, signal: AbortSignal.timeout(10_000) })
  if (!response.ok) throw new Error(`API returned status code ${response.status}`)
  const [result] = await response.json()
  return result ? { lat: Number(result.lat), lng: Number(result.lon) } : null
}

async function findCoordinates(queries) {
  for (const query of queries) {
    const result = await coordinates(query)
    if (result?.lat && result?.lng) return result
    await pause(1_500)
  }
  return null
}

async function geocodeDistricts() {
  const { rows } = await pool.query(`SELECT d.dr_id, d.dr_name, d.dr_name_en, p.pr_name, p.pr_name_en FROM districts d JOIN provinces p ON d.pr_id = p.pr_id WHERE d.lat IS NULL OR d.lng IS NULL`)
  console.log(`Found ${rows.length} districts to update.`)
  for (const [index, row] of rows.entries()) {
    console.log(`[${index + 1}/${rows.length}] Searching: ${row.dr_name_en}...`)
    const result = await findCoordinates([`${row.dr_name_en}, ${row.pr_name_en}, Laos`, `ເມືອງ${row.dr_name}, ${row.pr_name}, Laos`, `${row.dr_name_en}, Laos`])
    if (!result) console.log('Not found on map; manual update required.')
    else { await pool.query('UPDATE districts SET lat = $1, lng = $2 WHERE dr_id = $3', [result.lat, result.lng, row.dr_id]); console.log(`Updated (${result.lat}, ${result.lng})`) }
    await pause(1_500)
  }
}

async function geocodeVillages() {
  const { rows } = await pool.query(`SELECT v.vill_id, v.vill_name, v.vill_name_en, d.dr_id, d.dr_name, d.dr_name_en, p.pr_name, p.pr_name_en FROM villages v JOIN districts d ON v.dr_id = d.dr_id JOIN provinces p ON d.pr_id = p.pr_id WHERE v.lat IS NULL OR v.lng IS NULL`)
  console.log(`Found ${rows.length} villages to update.`)
  for (const [index, row] of rows.entries()) {
    console.log(`[${index + 1}/${rows.length}] Searching: ${row.vill_name_en}...`)
    const result = await findCoordinates([`${row.vill_name_en}, ${row.dr_name_en}, ${row.pr_name_en}, Laos`, `ບ້ານ${row.vill_name}, ເມືອງ${row.dr_name}, ${row.pr_name}, Laos`, `${row.vill_name_en}, Laos`])
    if (result) { await pool.query('UPDATE villages SET lat = $1, lng = $2 WHERE vill_id = $3', [result.lat, result.lng, row.vill_id]); console.log(`Updated (${result.lat}, ${result.lng})`) }
    else {
      const fallback = await pool.query('SELECT lat, lng FROM districts WHERE dr_id = $1', [row.dr_id])
      const district = fallback.rows[0]
      if (district?.lat && district?.lng) { await pool.query('UPDATE villages SET lat = $1, lng = $2 WHERE vill_id = $3', [district.lat, district.lng, row.vill_id]); console.log(`Used district fallback (${district.lat}, ${district.lng})`) }
      else console.log('District fallback failed; manual update required.')
    }
    await pause(1_500)
  }
}

try { console.log('Connected to database. Starting geocoding process...'); await geocodeDistricts(); await geocodeVillages(); console.log('Geocoding finished!') } finally { await pool.end() }
