const MAX_TEXT_LENGTH = 240
const MAX_LABEL_LENGTH = 120

export function hasConfiguredValue(value) {
  return value !== undefined && value !== null && String(value).trim().length > 0
}

export function safeLabel(value) {
  const text = String(value ?? '').trim()
  return text ? text.slice(0, MAX_LABEL_LENGTH) : null
}

/** Log only an origin and pathname; credentials and query strings are never included. */
export function safeEndpoint(value, secrets = []) {
  try {
    const url = new URL(String(value))
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return '[invalid]'
    const pathname = sanitizeProviderText(url.pathname, secrets)
    const safePath = /(?:api[_ -]?key|token|secret|password)/i.test(pathname) ? '[path redacted]' : pathname
    return `${url.origin}${safePath}`.slice(0, 300)
  } catch {
    return '[invalid]'
  }
}

function secretVariants(secrets) {
  const variants = new Set()
  for (const secret of secrets) {
    if (!hasConfiguredValue(secret)) continue
    const value = String(secret)
    variants.add(value)
    try { variants.add(encodeURIComponent(value)) } catch { /* ignore malformed secret text */ }
    try {
      const json = JSON.stringify(value)
      if (json.length > 2) variants.add(json.slice(1, -1))
    } catch { /* ignore malformed secret text */ }
  }
  return [...variants]
}

/** Redact credentials, URLs, and common authorization fields from provider errors. */
export function sanitizeProviderText(value, secrets = []) {
  let text = String(value ?? '').trim()
  for (const secret of secretVariants(secrets)) text = text.split(secret).join('[redacted]')
  text = text
    .replace(/https?:\/\/[^\s]+/gi, '[url redacted]')
    .replace(/\bBearer\s+[^\s,;]+/gi, 'Bearer [redacted]')
    .replace(/\b(?:sk|pk)-[A-Za-z0-9_-]{6,}\b/gi, '[redacted]')
    .replace(/((?:api[_ -]?key|authorization|token|secret|password)\s*[:=]\s*)[^\s,;]+/gi, '$1[redacted]')
    .replace(/\s+/g, ' ')
  return text.slice(0, MAX_TEXT_LENGTH) || '[unavailable]'
}

export function sanitizeErrorCode(value) {
  if (typeof value !== 'string' && typeof value !== 'number') return null
  const text = String(value).trim()
  return /^[A-Za-z0-9_.:-]{1,80}$/.test(text) ? text : null
}

export function providerErrorDetails(payload, secrets = []) {
  const error = payload?.error
  const message = error && typeof error === 'object'
    ? error.message
    : typeof error === 'string' ? error : null
  const code = error && typeof error === 'object'
    ? error.code ?? error.type
    : null
  return {
    errorMessage: sanitizeProviderText(message || 'Provider returned an error', secrets),
    errorCode: sanitizeErrorCode(code),
  }
}

/**
 * Write one bounded structured log line. Callers must pass metadata only; the
 * final secret replacement is a defense against accidental metadata leakage.
 */
export function writeAiDiagnostic({ event, fields = {}, secrets = [], level = 'info', logger = console }) {
  try {
    let line = `[ai-provider] ${JSON.stringify({ event, ...fields })}`
    for (const secret of secretVariants(secrets)) line = line.split(secret).join('[redacted]')
    line = line.replace(/\b(?:sk|pk)-[A-Za-z0-9_-]{6,}\b/gi, '[redacted]')
    const output = level === 'error'
      ? (logger.error || logger.log)
      : (logger.log || logger.error)
    if (typeof output === 'function') output.call(logger, line)
  } catch {
    // Diagnostics must never disable the deterministic fallback.
  }
}

export function logAiConfigDiagnostics({ env = {}, config = {}, feature = 'unknown', logger = console }) {
  const secrets = [env.AI_API_KEY, env.OPENAI_API_KEY, config.apiKey]
  writeAiDiagnostic({
    event: 'config',
    level: 'info',
    logger,
    secrets,
    fields: {
      feature,
      AI_API_KEY_configured: hasConfiguredValue(env.AI_API_KEY),
      aiApiKeyConfigured: hasConfiguredValue(env.AI_API_KEY),
      openAiApiKeyConfigured: hasConfiguredValue(env.OPENAI_API_KEY),
      apiKeyConfigured: hasConfiguredValue(config.apiKey),
      AI_PROVIDER: safeLabel(config.provider || env.AI_PROVIDER),
      AI_MODEL: safeLabel(config.model || env.AI_MODEL || env.OPENAI_MODEL),
      provider: safeLabel(config.provider || env.AI_PROVIDER),
      model: safeLabel(config.model || env.AI_MODEL || env.OPENAI_MODEL),
      endpoint: safeEndpoint(env.AI_BASE_URL || env.OPENAI_BASE_URL || config.baseUrl || 'https://api.openai.com/v1', secrets),
      configured: Boolean(config.configured),
      reason: safeLabel(config.reason),
    },
  })
}
