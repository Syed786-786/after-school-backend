import { lessons } from '../data/lessons.js'
import { teachers } from '../data/teachers.js'
import { closeDatabase, getDatabase } from '../db.js'

try {
  const database = getDatabase()
  const lessonCollection = database.collection('lesson')
  const teacherCollection = database.collection('teacher')
  let lessonsAdded = 0
  let teachersAdded = 0
  let teachersLinked = 0

  for (const teacher of teachers) {
    const result = await teacherCollection.updateOne(
      { _id: teacher._id },
      { $setOnInsert: teacher },
      { upsert: true },
    )
    teachersAdded += result.upsertedCount
  }

  for (const lesson of lessons) {
    const result = await lessonCollection.updateOne(
      { _id: lesson._id },
      { $setOnInsert: { ...lesson, space: 5 } },
      { upsert: true },
    )
    lessonsAdded += result.upsertedCount

    // Starter lessons created before the teacher feature need a link too.
    if (result.upsertedCount === 0) {
      const link = await lessonCollection.updateOne(
        { _id: lesson._id, teacherId: { $exists: false } },
        { $set: { teacherId: lesson.teacherId } },
      )
      teachersLinked += link.modifiedCount
    }
  }

  try {
    await database.createCollection('order')
  } catch (error) {
    if (error.codeName !== 'NamespaceExists') throw error
  }

  console.log(`Added ${lessonsAdded} lessons and ${teachersAdded} teachers.`)
  console.log(`Linked ${teachersLinked} existing lessons to teachers.`)
} catch (error) {
  if (!process.env.MONGODB_URI) {
    console.error('Set MONGODB_URI in the API environment before seeding.')
  } else {
    console.error('Could not seed lessons and teachers in Atlas:', error.codeName || error.name)
  }
  process.exitCode = 1
} finally {
  await closeDatabase()
}
