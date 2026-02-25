import { zealyFetch } from '../../_lib/zealy.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })

  try {
    const addr = req.query.address.toLowerCase()
    const data = await zealyFetch('/leaderboard', { limit: 200, page: 1 })
    const user = data.data?.find(u => {
      const cw = (u.connectedWallet || '').toLowerCase()
      const wa = (u.address || '').toLowerCase()
      return cw === addr || wa === addr
    })
    if (!user) return res.json({ found: false })
    const rank = (data.data?.indexOf(user) ?? -1) + 1
    res.json({ found: true, rank: rank || null, ...user })
  } catch (err) {
    res.status(502).json({ error: err.message })
  }
}
