// Preloaded before every test file (see bunfig.toml).
// Starts a throwaway in-memory MongoDB and points the app at it, so tests never touch the real database.

import { afterAll } from 'bun:test'
import { MongoMemoryServer } from 'mongodb-memory-server'

const mongo = await MongoMemoryServer.create()

// Overrides the MONGODB_URI that Bun loads from .env
process.env.MONGODB_URI = mongo.getUri()

afterAll(async () => {
    await mongo.stop()
})
