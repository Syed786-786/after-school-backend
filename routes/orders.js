import { randomUUID } from 'node:crypto'
import { isDeepStrictEqual } from 'node:util'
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
    const orders = getDatabase().collection('order')
    // A retry uses the same ID, so it can reuse the order already saved.
    const result = await orders.updateOne(
      { _id: orderId },
      { $setOnInsert: order },
      { upsert: true },
    )

    if (result.upsertedCount === 0) {
      const savedOrder = await orders.findOne({ _id: orderId })
      if (!savedOrder || savedOrder.name !== order.name || savedOrder.phone !== order.phone
        || !isDeepStrictEqual(savedOrder.items, order.items)) {
        response.status(409).json({ error: 'This order reference belongs to a different order.' })
        return
      }
    }

    response.status(result.upsertedCount === 1 ? 201 : 200).json({ orderId })
  } catch (error) {
    console.error('Could not save the order:', error.codeName || error.name)
    response.status(503).json({ error: 'The order could not be saved. Try checkout again.' })
  }
})

export default router
