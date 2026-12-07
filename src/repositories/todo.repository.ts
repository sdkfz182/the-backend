// Data access layer: the only place that talks to the `todolist` collection.

import { ObjectId, type Filter } from 'mongodb'
import { db } from '../config/db'
import type { Todo, TodoFilters } from '../schemas/todo.schema'

const todos = db.collection<Todo>('todolist')

// Every query skips soft-deleted todos
const active = { dateDeleted: null }

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export async function insertTodo(todo: Omit<Todo, '_id'>) {
    const result = await todos.insertOne({ ...todo })
    return { ...todo, _id: result.insertedId }
}

export async function findTodos(filters: TodoFilters) {
    const query: Filter<Todo> = { ...active }
    if (filters.title) query.title = { $regex: escapeRegex(filters.title), $options: 'i' }
    if (filters.category) query.category = filters.category
    if (filters.completed !== undefined) query.completed = filters.completed

    return todos.find(query).sort({ dateCreated: -1 }).toArray()
}

export async function findTodoById(id: string) {
    return todos.findOne({ _id: new ObjectId(id), ...active })
}

export async function updateTodoById(id: string, changes: Partial<Todo>) {
    return todos.findOneAndUpdate(
        { _id: new ObjectId(id), ...active },
        { $set: changes },
        { returnDocument: 'after' }
    )
}

export async function softDeleteTodoById(id: string) {
    const result = await todos.updateOne(
        { _id: new ObjectId(id), ...active },
        { $set: { dateDeleted: new Date() } }
    )
    return result.matchedCount > 0
}
