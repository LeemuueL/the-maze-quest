import { zealyFetch, envCategoryNames } from '../_lib/zealy.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })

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
    res.status(502).json({ error: err.message })
  }
}
