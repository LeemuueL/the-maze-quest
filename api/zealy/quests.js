import { zealyFetch } from '../_lib/zealy.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })

  try {
    const data = await zealyFetch('/quests')
    res.json(data)
  } catch (err) {
    res.status(502).json({ error: err.message })
  }
}
