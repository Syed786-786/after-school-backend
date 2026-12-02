import { Router } from 'express'
import { getDatabase } from '../db.js'

const router = Router()

router.get('/', async (request, response) => {
  try {
    const teachers = await getDatabase().collection('teacher')
      .find()
      .sort({ lastName: 1, firstName: 1 })
      .toArray()
    response.json(teachers)
  } catch (error) {
    console.error('Could not read teachers from Atlas:', error.codeName || error.name)
    response.status(503).json({ error: 'Teachers are temporarily unavailable.' })
  }
})

export default router
