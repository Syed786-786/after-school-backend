import { MongoClient } from 'mongodb'

let client

export function getDatabase() {
  if (!client) {
    const uri = process.env.MONGODB_URI
    if (!uri) {
      throw new Error('Set MONGODB_URI in the API environment.')
    }

    client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 })
  }

  const databaseName = process.env.MONGODB_DB || 'cst3144_after_school'
  return client.db(databaseName)
}

export async function closeDatabase() {
  if (client) {
    await client.close()
    client = undefined
  }
}
