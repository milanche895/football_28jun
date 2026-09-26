import { MongoClient, Db } from 'mongodb'

const uri = process.env.MONGODB_URI

if (!uri) {
  throw new Error('MONGODB_URI is not set')
}

const globalForMongo = globalThis as unknown as {
  mongoClient?: MongoClient
  mongoPromise?: Promise<MongoClient>
}

function getClientPromise() {
  if (!globalForMongo.mongoPromise) {
    const client = new MongoClient(uri as string)
    globalForMongo.mongoPromise = client.connect().then((connected) => {
      globalForMongo.mongoClient = connected
      return connected
    })
  }
  return globalForMongo.mongoPromise
}

export async function getDb(): Promise<Db> {
  const client = await getClientPromise()
  return client.db()
}
