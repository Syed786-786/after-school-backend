import { Router } from 'express'
import { getDatabase } from '../db.js'

const router = Router()

router.get('/:lessonid', async (request, response) => {
  const lessonId = request.params.lessonid

  try {
    const database = getDatabase()
    const lesson = await database.collection('lesson').findOne({ _id: lessonId })

    if (!lesson) {
      response.status(404).json({ error: 'Lesson not found.' })
      return
    }

    const orders = database.collection('order').find(
      { status: 'confirmed', 'items.lessonId': lessonId },
      { projection: { _id: 0, items: 1 } },
    )
    let enrolment = 0

    for await (const order of orders) {
      for (const item of order.items) {
        if (item.lessonId === lessonId) enrolment += item.quantity
      }
    }

    response.json({ lessonId, enrolment })
  } catch (error) {
    console.error('Could not count enrolment in Atlas:', error.codeName || error.name)
    response.status(503).json({ error: 'Enrolment is temporarily unavailable.' })
  }
})

export default router
