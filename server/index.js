import express                            from 'express'
import cors                               from 'cors'
import { createHash, randomBytes }        from 'node:crypto'
import { readFileSync }                   from 'node:fs'
import { resolve, dirname }              from 'node:path'
import { fileURLToPath }                  from 'node:url'

// ── Load .env ─────────────────────────────────────────────────────────────────
const __dirname = dirname(fileURLToPath(import.meta.url))
try {
  const env = readFileSync(resolve(__dirname, '../.env'), 'utf8')
  for (const line of env.split('\n')) {
    const [k, ...rest] = line.split('=')
    if (k?.trim() && !k.startsWith('#')) process.env[k.trim()] = rest.join('=').trim()
  }
} catch { /* .env is optional */ }

const app  = express()
const PORT = process.env.PORT || 3001

app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:4173'] }))
app.use(express.json({ limit: '20mb' }))

// ─── ANTHROPIC PROXY ──────────────────────────────────────────────────────────
// POST /api/verify  — forwards to Anthropic, injecting the key server-side
app.post('/api/verify', async (req, res) => {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    return res.status(500).json({ error: 'ANTHROPIC_API_KEY not set in .env' })
  }
  try {
    const upstream = await fetch('https://api.anthropic.com/v1/messages', {
      method:  'POST',
      headers: {
        'Content-Type':      'application/json',
        'x-api-key':         apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify(req.body),
    })
    const data = await upstream.json()
    res.status(upstream.status).json(data)
  } catch (err) {
    res.status(502).json({ error: 'Upstream error: ' + err.message })
  }
})

// ─── TWITTER OAUTH 2.0 PKCE ───────────────────────────────────────────────────
// In-memory PKCE store  { state → { verifier, expires } }
// Use Redis / DB in production.
const pkceStore = new Map()

function b64url(buf) {
  return buf.toString('base64')
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}
function codeVerifier()               { return b64url(randomBytes(32)) }
function codeChallenge(verifier)      { return b64url(createHash('sha256').update(verifier).digest()) }

// GET /api/auth/twitter/init  — start the OAuth 2.0 PKCE flow
app.get('/api/auth/twitter/init', (req, res) => {
  const clientId     = process.env.TWITTER_CLIENT_ID
  const redirectUri  = process.env.TWITTER_REDIRECT_URI || `http://localhost:5173/callback.html`

  if (!clientId) {
    return res.status(503).json({
      error: 'Twitter OAuth not configured — add TWITTER_CLIENT_ID to your .env file',
    })
  }

  const state     = b64url(randomBytes(16))
  const verifier  = codeVerifier()
  const challenge = codeChallenge(verifier)

  // Store for 10 min; clean up expired entries on each request
  const now = Date.now()
  for (const [k, v] of pkceStore) if (v.expires < now) pkceStore.delete(k)
  pkceStore.set(state, { verifier, expires: now + 10 * 60 * 1000 })

  const params = new URLSearchParams({
    response_type:         'code',
    client_id:             clientId,
    redirect_uri:          redirectUri,
    scope:                 'users.read tweet.read',
    state,
    code_challenge:        challenge,
    code_challenge_method: 'S256',
  })

  res.json({ url: `https://twitter.com/i/oauth2/authorize?${params}` })
})

// GET /api/auth/twitter/callback  — exchange code for token, return handle
app.get('/api/auth/twitter/callback', async (req, res) => {
  const { code, state } = req.query
  const clientId        = process.env.TWITTER_CLIENT_ID
  const clientSecret    = process.env.TWITTER_CLIENT_SECRET  // optional (public clients don't need it)
  const redirectUri     = process.env.TWITTER_REDIRECT_URI || `http://localhost:5173/callback.html`

  if (!code || !state) return res.status(400).json({ error: 'Missing code or state' })

  const stored = pkceStore.get(state)
  if (!stored || Date.now() > stored.expires) {
    pkceStore.delete(state)
    return res.status(400).json({ error: 'Invalid or expired state — please try again' })
  }
  pkceStore.delete(state) // single-use

  try {
    // ── Step 1: exchange code for access token
    const tokenBody = new URLSearchParams({
      code,
      grant_type:    'authorization_code',
      redirect_uri:  redirectUri,
      code_verifier: stored.verifier,
      client_id:     clientId,
    })

    const tokenHeaders = { 'Content-Type': 'application/x-www-form-urlencoded' }
    // Confidential clients supply Basic auth; public clients omit it
    if (clientSecret) {
      tokenHeaders['Authorization'] =
        'Basic ' + Buffer.from(`${clientId}:${clientSecret}`).toString('base64')
    }

    const tokenRes  = await fetch('https://api.twitter.com/2/oauth2/token', {
      method:  'POST',
      headers: tokenHeaders,
      body:    tokenBody,
    })
    const tokenData = await tokenRes.json()

    if (!tokenData.access_token) {
      console.error('[twitter-oauth] Token error:', tokenData)
      return res.status(400).json({ error: tokenData.error_description || 'Token exchange failed' })
    }

    // ── Step 2: fetch the user's handle
    const userRes  = await fetch('https://api.twitter.com/2/users/me', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    })
    const userData = await userRes.json()

    if (!userData.data?.username) {
      return res.status(400).json({ error: 'Could not fetch Twitter username' })
    }

    res.json({ handle: `@${userData.data.username}` })
  } catch (err) {
    console.error('[twitter-oauth] Error:', err.message)
    res.status(500).json({ error: 'OAuth exchange failed' })
  }
})

// ─── ZEALY PROXY ──────────────────────────────────────────────────────────────
const ZEALY_BASE = 'https://api-v2.zealy.io/public/communities'

async function zealyFetch(path, params = {}) {
  const apiKey = process.env.ZEALY_API_KEY
  const sub    = process.env.ZEALY_COMMUNITY_SUBDOMAIN
  if (!apiKey || !sub || sub === 'YOUR_COMMUNITY_SUBDOMAIN_HERE') {
    throw new Error('ZEALY_API_KEY and ZEALY_COMMUNITY_SUBDOMAIN must be set in .env')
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

// GET /api/zealy/leaderboard?limit=50&page=1&sprintId=optional
// NOTE: Zealy requires page >= 1
app.get('/api/zealy/leaderboard', async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 50, 200)
    const page  = Math.max(Number(req.query.page) || 1, 1)   // Zealy: page is 1-based
    const params = { limit, page }
    if (req.query.sprintId) params.sprintId = req.query.sprintId
    const data = await zealyFetch('/leaderboard', params)
    res.json(data)
  } catch (err) {
    console.error('[zealy]', err.message)
    res.status(502).json({ error: err.message })
  }
})

// GET /api/zealy/quests — list all published quests
app.get('/api/zealy/quests', async (req, res) => {
  try {
    const data = await zealyFetch('/quests')
    res.json(data)
  } catch (err) {
    console.error('[zealy]', err.message)
    res.status(502).json({ error: err.message })
  }
})

// Build category name map from ZEALY_CAT_<uuid>=Name env vars
function envCategoryNames() {
  const map = {}
  for (const [k, v] of Object.entries(process.env)) {
    if (k.startsWith('ZEALY_CAT_')) {
      const id = k.slice('ZEALY_CAT_'.length)
      map[id] = v
    }
  }
  return map
}

// GET /api/zealy/categories — list quest categories with names
// Zealy's API doesn't expose category names, so we use env var overrides (ZEALY_CAT_<id>=Name)
// and fall back to extracting unique categoryIds from the quests list.
app.get('/api/zealy/categories', async (req, res) => {
  try {
    const nameMap = envCategoryNames()
    const quests  = await zealyFetch('/quests')
    const arr     = Array.isArray(quests) ? quests : (quests.quests || quests.data || [])
    const seen    = new Map()
    for (const q of arr) {
      if (q.categoryId && !seen.has(q.categoryId)) {
        seen.set(q.categoryId, {
          id:   q.categoryId,
          name: nameMap[q.categoryId] || null,
        })
      }
    }
    res.json(Array.from(seen.values()))
  } catch (err) {
    console.error('[zealy categories]', err.message)
    res.status(502).json({ error: err.message })
  }
})

// GET /api/zealy/user/:address — find a user by wallet address in leaderboard
app.get('/api/zealy/user/:address', async (req, res) => {
  try {
    const addr = req.params.address.toLowerCase()
    // Fetch up to 200 entries to search — enough for most communities
    const data = await zealyFetch('/leaderboard', { limit: 200, page: 1 })
    const user = data.data?.find(u => {
      const cw = (u.connectedWallet || '').toLowerCase()
      const wa = (u.address || '').toLowerCase()
      return cw === addr || wa === addr
    })
    if (!user) return res.json({ found: false })
    // Compute rank from array position (Zealy doesn't always return explicit rank)
    const rank = (data.data?.indexOf(user) ?? -1) + 1
    res.json({ found: true, rank: rank || null, ...user })
  } catch (err) {
    console.error('[zealy]', err.message)
    res.status(502).json({ error: err.message })
  }
})

// ─── HEALTH ───────────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => res.json({ ok: true }))

app.listen(PORT, () =>
  console.log(`[maze-server] Running on http://localhost:${PORT}`)
)
