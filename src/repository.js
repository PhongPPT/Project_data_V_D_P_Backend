import pg from 'pg'

// node-postgres returns NUMERIC as a string by default.  The Go implementation
// returned float values, so keep this public API detail compatible.
pg.types.setTypeParser(1700, (value) => Number(value))

export class GeoRepository {
  constructor(pool) {
    this.pool = pool
  }

  async fetchProvinces(limit, offset) {
    return this.#fetch(
      'SELECT pr_id AS id, pr_name AS name, pr_name_en AS name_en, lat, lng FROM provinces ORDER BY pr_id LIMIT $1 OFFSET $2',
      [],
      [limit, offset],
    )
  }

  async fetchDistrictsByProvince(provinceId, limit, offset) {
    return this.#fetch(
      'SELECT dr_id AS id, dr_name AS name, dr_name_en AS name_en, pr_id AS province_id, lat, lng FROM districts WHERE pr_id = $1 ORDER BY dr_id LIMIT $2 OFFSET $3',
      [provinceId],
      [limit, offset],
      'pr_id',
    )
  }

  async fetchVillagesByDistrict(districtId, limit, offset) {
    return this.#fetch(
      'SELECT vill_id AS id, vill_name AS name, vill_name_en AS name_en, dr_id AS district_id, lat, lng FROM villages WHERE dr_id = $1 ORDER BY vill_id LIMIT $2 OFFSET $3',
      [districtId],
      [limit, offset],
      'dr_id',
    )
  }

  async #fetch(dataQuery, filters, paging, filterColumn) {
    const countQuery = filterColumn
      ? `SELECT COUNT(*)::int AS total FROM ${filterColumn === 'pr_id' ? 'districts' : 'villages'} WHERE ${filterColumn} = $1`
      : 'SELECT COUNT(*)::int AS total FROM provinces'
    const [count, data] = await Promise.all([
      this.pool.query(countQuery, filters),
      this.pool.query(dataQuery, [...filters, ...paging]),
    ])
    return { rows: data.rows, total: count.rows[0].total }
  }
}

export function createPool(config) {
  return new pg.Pool(config)
}
