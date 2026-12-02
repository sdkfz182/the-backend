// Todo list database thing

import { MongoClient } from 'mongodb'

const uri = process.env.MONGODB_URI
if(!uri) throw new Error('MONGODB_URI is not set')

const client = new MongoClient(uri)
await client.connect();
await client.db('admin').command({ ping: 1 })
console.log('[SUCCESS] DB Connected...')

export const db = client.db('todolist')
