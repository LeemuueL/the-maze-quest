import { zealyFetch } from '../_lib/zealy.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })

  try {
    const limit = Math.min(Number(req.query.limit) || 50, 200)
    const page  = Math.max(Number(req.query.page) || 1, 1)
    const params = { limit, page }
    if (req.query.sprintId) params.sprintId = req.query.sprintId
    const data = await zealyFetch('/leaderboard', params)
    res.json(data)
  } catch (err) {
    res.status(502).json({ error: err.message })
  }
}
