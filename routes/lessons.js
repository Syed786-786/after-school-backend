import { Router } from 'express'
import { getDatabase } from '../db.js'

const router = Router()

router.get('/', async (request, response) => {
  response.set('Access-Control-Allow-Origin', '*')

  try {
    const lessons = await getDatabase().collection('lesson').find().toArray()
    response.json(lessons)
  } catch (error) {
    console.error('Could not read lessons from Atlas:', error.codeName || error.name)
    response.status(503).json({ error: 'Lessons are temporarily unavailable.' })
  }
})

export default router
