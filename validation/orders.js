export function isOrderId(value) {
  return typeof value === 'string'
    && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value)
}

export function isValidOrder({ name, phone, items }) {
  if (typeof name !== 'string' || !/^\p{L}+$/u.test(name)) return false
  if (typeof phone !== 'string' || !/^[0-9]+$/.test(phone)) return false
  if (!Array.isArray(items) || items.length === 0) return false

  const lessonIds = new Set()
  for (const item of items) {
    if (!item || typeof item.lessonId !== 'string' || !item.lessonId.trim()) return false
    if (!Number.isSafeInteger(item.quantity) || item.quantity < 1) return false
    if (lessonIds.has(item.lessonId)) return false

    lessonIds.add(item.lessonId)
  }

  return true
}
