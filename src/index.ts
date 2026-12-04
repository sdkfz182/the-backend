import { Hono } from 'hono'
import { z } from 'zod'
import { zValidator } from '@hono/zod-validator'
import { db } from './db'

// ---------- SCHEMA ----------

const todoSchema = z.object({
  title: z.string().trim().min(1),
  completed: z.boolean().default(false),
  description: z.string().max(2048).optional(),
  category: z.string().optional().transform(s => s.toUpperCase()),
  dateCreated: z.date().default(() => new Date()),
  dateCompleted: z.date().nullish().default(null),
  dateDeleted: z.date().nullish().default(null)
})

const createTodoSchema = todoSchema.pick({
  title: true,
  completed: true,
  description: true,
  category: true
})

const updateTodoSchema = todoSchema
  .pick({
    title: true,
    description: true,
    category: true,
    dateCompleted: true
  })
  .partial()
  .extend({
    // redefined so the .default(false) doesn't silently reset it on every PATCH
    completed: z.boolean().optional()
  })

// ---------- DATABASE ---------

const todolist = db.collections('todolist');

async function createNote(data: { title: string, description?: string, category?: string}) {
  const result = await todoList.insertOne({
    ...data,
    completed: false,
    dateCreated: new Date(),
    dateCompleted: null,
    dateDeleted: null
  })
  return result.insertedId
}

// ---------- BACKEND ----------

function addNote() {
}

// ---------- ROUTES ----------

const app = new Hono()

app.get('/', (c) => {
  return c.text('Hello Hono!')
})

// Create todo
// Get todo
// Get all todo
// Update todo
// Delete todo

export default app
