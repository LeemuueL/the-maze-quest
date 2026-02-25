const ZEALY_BASE = 'https://api-v2.zealy.io/public/communities'

export async function zealyFetch(path, params = {}) {
  const apiKey = process.env.ZEALY_API_KEY
  const sub    = process.env.ZEALY_COMMUNITY_SUBDOMAIN
  if (!apiKey || !sub) {
    throw new Error('ZEALY_API_KEY and ZEALY_COMMUNITY_SUBDOMAIN must be set')
  }
  const qs  = Object.keys(params).length ? '?' + new URLSearchParams(params) : ''
  const res = await fetch(`${ZEALY_BASE}/${sub}${path}${qs}`, {
    headers: { 'x-api-key': apiKey, 'Content-Type': 'application/json' },
  })
  if (!res.ok) {
    const body = await res.text().catch(() => '')
    throw new Error(`Zealy ${res.status}: ${body}`)
  }
  return res.json()
}

export function envCategoryNames() {
  // First try ZEALY_CATEGORIES JSON env var (Vercel-compatible, no hyphens)
  if (process.env.ZEALY_CATEGORIES) {
    try { return JSON.parse(process.env.ZEALY_CATEGORIES) } catch {}
  }
  // Fallback: individual ZEALY_CAT_<uuid> env vars (local dev)
  const map = {}
  for (const [k, v] of Object.entries(process.env)) {
    if (k.startsWith('ZEALY_CAT_')) {
      map[k.slice('ZEALY_CAT_'.length)] = v
    }
  }
  return map
}
