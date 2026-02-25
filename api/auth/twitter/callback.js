export default async function handler(req, res) {
  // NOTE: Twitter OAuth PKCE flow requires persistent state storage (Redis/KV)
  // to work across serverless invocations. This route is a placeholder.
  // Currently unused — Connect X redirects to Zealy directly.
  res.status(503).json({ error: 'Twitter OAuth not available in serverless mode' })
}
