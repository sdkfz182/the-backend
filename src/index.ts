import { Hono } from 'hono'
import { z } from 'zod'
import { zValidator } from '@hono/zod-validator'
import { db } from './db'

const app = new Hono()

const todoSchema = z.object({
  name: z.string().trim().min(1),
  completed: boolean().default(false),
  description: string().optional(),
  category: string().optional(),
  dateCreated: date().default(() => new Date()),
  dateCompleted: date().nullish(),
})

app.get('/', (c) => {
  return c.text('Hello Hono!')
})

// Create todo
// Get todo
// Get all todo
// Update todo
// Delete todo

export default app
