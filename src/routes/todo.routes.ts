// HTTP layer: validates the request, calls the service, shapes the response.

import { Hono } from 'hono'
import { validate } from '../lib/validator'
import * as todoService from '../services/todo.service'
import {
    createTodoSchema,
    updateTodoSchema,
    listTodosQuerySchema,
    idParamSchema
} from '../schemas/todo.schema'

const todos = new Hono()

// List todos, optionally filtered: GET /todos?title=milk&category=HOME&completed=false
todos.get('/', validate('query', listTodosQuerySchema), async (c) => {
    const filters = c.req.valid('query')
    return c.json(await todoService.listTodos(filters), 200)
})

// Get one todo
todos.get('/:id', validate('param', idParamSchema), async (c) => {
    const { id } = c.req.valid('param')
    return c.json(await todoService.getTodo(id), 200)
})

// Create todo
todos.post('/', validate('json', createTodoSchema), async (c) => {
    const data = c.req.valid('json')
    return c.json(await todoService.createTodo(data), 201)
})

// Update todo (partial)
todos.patch('/:id', validate('param', idParamSchema), validate('json', updateTodoSchema), async (c) => {
    const { id } = c.req.valid('param')
    const data = c.req.valid('json')
    return c.json(await todoService.updateTodo(id, data), 200)
})

// Delete todo (soft delete)
todos.delete('/:id', validate('param', idParamSchema), async (c) => {
    const { id } = c.req.valid('param')
    await todoService.deleteTodo(id)
    return c.body(null, 204)
})

export default todos
