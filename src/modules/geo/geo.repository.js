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

  async searchLocations(query, limit, offset) {
    const locationsQuery = `
      SELECT pr_id AS id, pr_name AS name, pr_name_en AS name_en, lat, lng,
        'province'::text AS type, 1 AS type_order,
        NULL::varchar AS province_name, NULL::varchar AS province_name_en,
        NULL::varchar AS district_name, NULL::varchar AS district_name_en
      FROM provinces
      WHERE pr_name ILIKE '%' || $1 || '%' OR pr_name_en ILIKE '%' || $1 || '%'
      UNION ALL
      SELECT d.dr_id AS id, d.dr_name AS name, d.dr_name_en AS name_en, d.lat, d.lng,
        'district'::text AS type, 2 AS type_order,
        p.pr_name AS province_name, p.pr_name_en AS province_name_en,
        NULL::varchar AS district_name, NULL::varchar AS district_name_en
      FROM districts d JOIN provinces p ON p.pr_id = d.pr_id
      WHERE d.dr_name ILIKE '%' || $1 || '%' OR d.dr_name_en ILIKE '%' || $1 || '%'
      UNION ALL
      SELECT v.vill_id AS id, v.vill_name AS name, v.vill_name_en AS name_en, v.lat, v.lng,
        'village'::text AS type, 3 AS type_order,
        p.pr_name AS province_name, p.pr_name_en AS province_name_en,
        d.dr_name AS district_name, d.dr_name_en AS district_name_en
      FROM villages v
      JOIN districts d ON d.dr_id = v.dr_id
      JOIN provinces p ON p.pr_id = d.pr_id
      WHERE v.vill_name ILIKE '%' || $1 || '%' OR v.vill_name_en ILIKE '%' || $1 || '%'
    `
    const [count, data] = await Promise.all([
      this.pool.query(`SELECT COUNT(*)::int AS total FROM (${locationsQuery}) AS locations`, [query]),
      this.pool.query(`${locationsQuery} ORDER BY type_order, name LIMIT $2 OFFSET $3`, [query, limit, offset]),
    ])
    return { rows: data.rows.map(({ type_order, ...location }) => location), total: count.rows[0].total }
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
