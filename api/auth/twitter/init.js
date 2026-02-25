import { createHash, randomBytes } from 'node:crypto'

function b64url(buf) {
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}

export default function handler(req, res) {
  const clientId    = process.env.TWITTER_CLIENT_ID
  const redirectUri = process.env.TWITTER_REDIRECT_URI

  if (!clientId) {
    return res.status(503).json({ error: 'Twitter OAuth not configured' })
  }

  const state     = b64url(randomBytes(16))
  const verifier  = b64url(randomBytes(32))
  const challenge = b64url(createHash('sha256').update(verifier).digest())

  // NOTE: In-memory PKCE store doesn't persist across serverless invocations.
  // Twitter OAuth is currently unused (Connect X redirects to Zealy).
  // For full OAuth support, use Vercel KV or Redis.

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
}
