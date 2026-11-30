export function pagination(searchParams) {
  const page = positiveInt(searchParams.get('page'), 1)
  return { page, limit: Math.min(positiveInt(searchParams.get('limit'), 10), 100) }
}

function positiveInt(value, fallback) {
  if (value === null || !/^[+-]?\d+$/.test(value)) return fallback
  const number = Number(value)
  return Number.isSafeInteger(number) && number > 0 ? number : fallback
}

export function validId(value) {
  return /^[+-]?\d+$/.test(value) && Number.isSafeInteger(Number(value))
}

export async function list(fetcher, page, limit) {
  const { rows, total } = await fetcher(limit, (page - 1) * limit)
  return {
    status: 1,
    data: {
      list_data: rows,
      pagination: {
        current_page: page,
        current_page_total_item: rows.length,
        total_items: total,
        total_page: Math.max(1, Math.ceil(total / limit)),
      },
    },
    error: null,
  }
}

export function errorResponse(error) {
  return { status: 0, data: null, error: error instanceof Error ? error.message : String(error) }
}
