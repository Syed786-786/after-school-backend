import { Router } from 'express'
import { getDatabase } from '../db.js'
import { CheckoutError, confirmOrder } from '../services/confirmOrder.js'
import { isOrderId } from '../validation/orders.js'

const router = Router()
const isText = (value) => typeof value === 'string' && value.trim().length > 0

const lessonFields = {
  topic: isText,
  location: isText,
  image: isText,
  teacherId: isText,
  price: (value) => Number.isFinite(value) && value >= 0,
  space: (value) => Number.isSafeInteger(value) && value >= 0,
}

router.get('/', async (request, response) => {
  try {
    const search = typeof request.query.search === 'string'
      ? request.query.search.trim().toLowerCase()
      : ''
    const teacherId = typeof request.query.teacherId === 'string' ? request.query.teacherId.trim() : ''
    const filter = teacherId ? { teacherId } : {}
    const lessons = await getDatabase().collection('lesson').find(filter).toArray()
    const matchingLessons = lessons.filter((lesson) => {
      const values = [lesson.topic, lesson.location, lesson.price, lesson.space]
      return values.some((value) => String(value).toLowerCase().includes(search))
    })

    response.json(matchingLessons)
  } catch (error) {
    console.error('Could not read lessons from Atlas:', error.codeName || error.name)
    response.status(503).json({ error: 'Lessons are temporarily unavailable.' })
  }
})

router.put('/', async (request, response) => {
  const orderId = request.body?.orderId
  if (!isOrderId(orderId)) {
    response.status(400).json({ error: 'Enter a valid order ID.' })
    return
  }

  try {
    await confirmOrder(orderId)
    response.json({ orderId, status: 'confirmed' })
  } catch (error) {
    if (error instanceof CheckoutError) {
      response.status(error.status).json({ error: error.message })
      return
    }

    console.error('Could not confirm the order:', error.codeName || error.name)
    response.status(503).json({ error: 'The order could not be confirmed. Try checkout again.' })
  }
})

router.put('/:lessonId', async (request, response) => {
  const changes = request.body || {}
  const fields = Object.entries(changes)
  const validFields = fields.every(([key, value]) => Object.hasOwn(lessonFields, key) && lessonFields[key](value))

  if (fields.length === 0 || !validFields) {
    response.status(400).json({ error: 'Provide valid topic, location, image, teacherId, price, or space fields.' })
    return
  }

  try {
    const database = getDatabase()
    if (changes.teacherId) {
      const teacher = await database.collection('teacher').findOne({ _id: changes.teacherId })
      if (!teacher) {
        response.status(400).json({ error: 'Teacher not found.' })
        return
      }
    }

    const result = await database.collection('lesson').updateOne(
      { _id: request.params.lessonId },
      { $set: changes },
    )
    if (result.matchedCount === 0) {
      response.status(404).json({ error: 'Lesson not found.' })
      return
    }

    response.json({ lessonId: request.params.lessonId, ...changes })
  } catch (error) {
    console.error('Could not update the lesson:', error.codeName || error.name)
    response.status(503).json({ error: 'The lesson could not be updated.' })
  }
})

export default router
