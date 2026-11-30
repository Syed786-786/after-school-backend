import { getDatabase, getMongoClient } from '../db.js'

export class CheckoutError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export async function confirmOrder(orderId) {
  const database = getDatabase()
  const orders = database.collection('order')
  const lessons = database.collection('lesson')

  // Commit the availability changes and the order status together.
  return getMongoClient().withSession((session) => session.withTransaction(async () => {
    const order = await orders.findOne({ _id: orderId }, { session })
    if (!order) throw new CheckoutError(404, 'Order not found.')
    if (order.status === 'confirmed') return

    for (const item of order.items) {
      const lesson = await lessons.findOne({ _id: item.lessonId }, { session })
      if (!lesson || lesson.space < item.quantity) {
        throw new CheckoutError(409, 'Lesson availability changed. Choose your places again.')
      }

      const space = lesson.space - item.quantity
      await lessons.updateOne({ _id: item.lessonId }, { $set: { space } }, { session })
    }

    await orders.updateOne({ _id: orderId }, { $set: { status: 'confirmed' } }, { session })
  }))
}
