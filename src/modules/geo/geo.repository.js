export class GeoRepository {
  constructor(pool) {
    this.pool = pool
  }

  async fetchProvinces(limit, offset) {
    return this.#fetch(
      'SELECT pr_id AS id, pr_name AS name, pr_name_en AS name_en, lat, lng FROM provinces ORDER BY pr_id LIMIT $1 OFFSET $2',
      [],
      [limit, offset],
      'provinces',
    )
  }

  async fetchDistrictsByProvince(provinceId, limit, offset) {
    return this.#fetch(
      'SELECT dr_id AS id, dr_name AS name, dr_name_en AS name_en, pr_id AS province_id, lat, lng FROM districts WHERE pr_id = $1 ORDER BY dr_id LIMIT $2 OFFSET $3',
      [provinceId],
      [limit, offset],
      'districts',
      'pr_id',
    )
  }

  async fetchVillagesByDistrict(districtId, limit, offset) {
    return this.#fetch(
      'SELECT vill_id AS id, vill_name AS name, vill_name_en AS name_en, dr_id AS district_id, lat, lng FROM villages WHERE dr_id = $1 ORDER BY vill_id LIMIT $2 OFFSET $3',
      [districtId],
      [limit, offset],
      'villages',
      'dr_id',
    )
  }

  async #fetch(dataQuery, filters, paging, table, filterColumn) {
    const countQuery = filterColumn
      ? `SELECT COUNT(*)::int AS total FROM ${table} WHERE ${filterColumn} = $1`
      : `SELECT COUNT(*)::int AS total FROM ${table}`
    const [count, data] = await Promise.all([
      this.pool.query(countQuery, filters),
      this.pool.query(dataQuery, [...filters, ...paging]),
    ])
    return { rows: data.rows, total: count.rows[0].total }
  }
}
