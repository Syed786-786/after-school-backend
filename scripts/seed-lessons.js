import { lessons } from '../data/lessons.js'
import { closeDatabase, getDatabase } from '../db.js'

try {
  const collection = getDatabase().collection('lesson')
  let added = 0

  for (const lesson of lessons) {
    const result = await collection.updateOne(
      { _id: lesson._id },
      { $setOnInsert: { ...lesson, space: 5 } },
      { upsert: true },
    )
    added += result.upsertedCount
  }

  console.log(`Added ${added} of ${lessons.length} starter lessons.`)
} catch (error) {
  if (!process.env.MONGODB_URI) {
    console.error('Set MONGODB_URI in the API environment before seeding.')
  } else {
    console.error('Could not seed lessons in Atlas:', error.codeName || error.name)
  }
  process.exitCode = 1
} finally {
  await closeDatabase()
}
