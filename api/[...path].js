const HOP_BY_HOP_HEADERS = new Set([
  'connection', 'keep-alive', 'proxy-authenticate', 'proxy-authorization',
  'te', 'trailer', 'transfer-encoding', 'upgrade',
])
const SKIPPED_REQUEST_HEADERS = new Set([
  ...HOP_BY_HOP_HEADERS,
  'host', 'origin', 'referer', 'content-length', 'accept-encoding',
])

function headerValue(value) {
  return Array.isArray(value) ? value.join(', ') : value
}

/**
 * Vercel same-origin proxy for the persistent Express/SQLite API.
 * API_PROXY_TARGET must be the backend origin, for example https://api.example.com.
 * The target is server-controlled; request URLs can never select another host.
 */
export default async function handler(req, res) {
  const target = process.env.API_PROXY_TARGET
  if (!target) {
    return res.status(503).json({ message: 'API proxy is not configured. Set API_PROXY_TARGET to the persistent backend origin.' })
  }
  if (!req.url?.startsWith('/api/')) {
    return res.status(404).json({ message: 'API route not found.' })
  }

  let targetUrl
  try {
    const base = target.endsWith('/') ? target : `${target}/`
    targetUrl = new URL(req.url, base)
    if (!['http:', 'https:'].includes(targetUrl.protocol)) throw new Error('Unsupported protocol')
  } catch {
    return res.status(500).json({ message: 'API_PROXY_TARGET must be a valid HTTP(S) backend origin.' })
  }

  const headers = new Headers()
  for (const [key, value] of Object.entries(req.headers || {})) {
    const normalized = key.toLowerCase()
    if (SKIPPED_REQUEST_HEADERS.has(normalized) || value === undefined) continue
    headers.set(normalized, headerValue(value))
  }

  const method = req.method || 'GET'
  let body
  if (!['GET', 'HEAD'].includes(method)) {
    if (req.body !== undefined && req.body !== null) {
      body = typeof req.body === 'string' || Buffer.isBuffer(req.body) ? req.body : JSON.stringify(req.body)
    } else if (req.readable) {
      body = req
    }
  }

  try {
    const response = await fetch(targetUrl, {
      method,
      headers,
      body,
      redirect: 'manual',
      ...(body ? { duplex: 'half' } : {}),
    })
    res.status(response.status)
    for (const name of ['content-type', 'cache-control', 'etag', 'last-modified', 'vary']) {
      const value = response.headers.get(name)
      if (value) res.setHeader(name, value)
    }
    const cookies = typeof response.headers.getSetCookie === 'function' ? response.headers.getSetCookie() : []
    if (cookies.length) res.setHeader('set-cookie', cookies)
    else {
      const cookie = response.headers.get('set-cookie')
      if (cookie) res.setHeader('set-cookie', cookie)
    }
    if (response.status === 204 || response.status === 304) return res.end()
    const payload = Buffer.from(await response.arrayBuffer())
    return res.send(payload)
  } catch (error) {
    console.error('Vercel API proxy request failed:', error.message)
    return res.status(502).json({ message: 'The backend API could not be reached.' })
  }
}
