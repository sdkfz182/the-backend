import { z } from 'zod'
import type { ObjectId } from 'mongodb'

// ---------- Stored document ----------

export type Todo = {
    _id?: ObjectId
    title: string
    completed: boolean
    description?: string | null
    category?: string | null
    dateCreated: Date
    dateCompleted: Date | null
    dateDeleted: Date | null // soft delete: null means the todo is active
}

// ---------- Request validation ----------

const title = z.string().trim().min(1).max(200)
const description = z.string().max(2048).nullable().transform(s => (s === '' ? null : s))
const category = z.string().trim().nullable().transform(s => (s === null || s === '' ? null : s.toUpperCase()))

export const createTodoSchema = z.object({
    title,
    description: description.optional(),
    category: category.optional()
})

export const updateTodoSchema = z
    .object({
        title,
        description,
        category,
        // dateCompleted is not accepted from the client; the service sets it from `completed`
        completed: z.boolean()
    })
    .partial()
    .refine(data => Object.keys(data).length > 0, { message: 'Provide at least one field to update' })

export const listTodosQuerySchema = z.object({
    title: z.string().trim().min(1).optional(),
    category: category.optional(),
    completed: z.enum(['true', 'false']).transform(v => v === 'true').optional()
})

export const idParamSchema = z.object({
    id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid todo id')
})

export type CreateTodoInput = z.infer<typeof createTodoSchema>
export type UpdateTodoInput = z.infer<typeof updateTodoSchema>
export type TodoFilters = z.infer<typeof listTodosQuerySchema>
