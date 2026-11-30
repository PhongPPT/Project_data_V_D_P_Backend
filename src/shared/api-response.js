export function errorResponse(error) {
  return { status: 0, data: null, error: error instanceof Error ? error.message : String(error) }
}
