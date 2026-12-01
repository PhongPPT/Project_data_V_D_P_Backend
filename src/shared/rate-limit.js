const RATE_LIMIT_EXCEEDED = {
  status: 0,
  data: null,
  error: 'Too Many Requests. Please try again in a minute.',
}

export async function rateLimitResponse(request, limiter) {
  const { success } = await limiter.limit({ key: clientKey(request) })
  if (success) return null

  return Response.json(RATE_LIMIT_EXCEEDED, {
    status: 429,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Retry-After': '60',
    },
  })
}

function clientKey(request) {
  // Cloudflare sets this header at the edge; it is the only client identifier
  // available before this public API authenticates callers.
  return request.headers.get('CF-Connecting-IP') ?? 'unknown'
}
