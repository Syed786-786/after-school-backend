import { randomUUID } from 'node:crypto'
import { Router } from 'express'
import { getDatabase } from '../db.js'
import { isOrderId, isValidOrder } from '../validation/orders.js'

const router = Router()

router.post('/', async (request, response) => {
  const body = request.body || {}
  const orderId = body.orderId ?? randomUUID()

  if (!isOrderId(orderId) || !isValidOrder(body)) {
    response.status(400).json({
      error: 'Enter a name with letters only, a phone with digits only, and valid lesson quantities.',
    })
    return
  }

  const order = {
    _id: orderId,
    name: body.name,
    phone: body.phone,
    items: body.items.map(({ lessonId, quantity }) => ({ lessonId, quantity })),
    status: 'pending',
  }

  try {
    // A retry uses the same ID, so it can reuse the order already saved.
    const result = await getDatabase().collection('order').updateOne(
      { _id: orderId },
      { $setOnInsert: order },
      { upsert: true },
    )
    response.status(result.upsertedCount === 1 ? 201 : 200).json({ orderId })
  } catch (error) {
    console.error('Could not save the order:', error.codeName || error.name)
    response.status(503).json({ error: 'The order could not be saved. Try checkout again.' })
  }
})

export default router
