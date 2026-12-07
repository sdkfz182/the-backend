// MongoDB connection. Imported once; Bun's top-level await connects before the app starts.

import { MongoClient } from 'mongodb'

const uri = process.env.MONGODB_URI
if (!uri) throw new Error('MONGODB_URI is not set')

// ignoreUndefined: optional fields that aren't sent are left out instead of stored as null
const client = new MongoClient(uri, { ignoreUndefined: true })
await client.connect()
await client.db('admin').command({ ping: 1 })
console.log('[SUCCESS] DB Connected...')

export const db = client.db('todolist')
