export function createRateLimit({ max = 100, windowMs = 60_000 } = {}) {
  const requests = new Map()

  return async (c, next) => {
    const key = c.env?.incoming?.socket?.remoteAddress ?? 'unknown'
    const now = Date.now()
    const record = requests.get(key)
    const active = !record || now - record.startedAt >= windowMs ? { startedAt: now, count: 0 } : record
    active.count += 1
    requests.set(key, active)

    if (active.count > max) return c.json({ error: 'Too Many Requests. Please wait a minute.' }, 429)
    await next()
  }
}
