// Business logic layer: receives validated input, applies rules, calls the repository.
// Keeps Hono's `c` and raw db calls out so it stays reusable and testable.

import * as repo from '../repositories/todo.repository'
import { NotFoundError } from '../lib/errors'
import type { CreateTodoInput, Todo, TodoFilters, UpdateTodoInput } from '../schemas/todo.schema'

export async function createTodo(input: CreateTodoInput) {
    return repo.insertTodo({
        ...input,
        completed: false,
        dateCreated: new Date(),
        dateCompleted: null,
        dateDeleted: null
    })
}

export async function listTodos(filters: TodoFilters) {
    return repo.findTodos(filters)
}

export async function getTodo(id: string) {
    const todo = await repo.findTodoById(id)
    if (!todo) throw new NotFoundError('Todo not found')
    return todo
}

export async function updateTodo(id: string, input: UpdateTodoInput) {
    const changes: Partial<Todo> = { ...input }

    const currentTodo = await repo.findTodoById(id)
    if (!currentTodo) throw new NotFoundError('Todo not found')

    // Keep dateCompleted in sync with the completed flag
    if (input.completed !== undefined) {
        changes.dateCompleted = input.completed ? new Date() : null

        if(changes.completed && currentTodo.dateCompleted === null)
            changes.dateCompleted = new Date()
            else if(changes.completed && currentTodo.dateCompleted !== null)
                changes.dateCompleted = currentTodo.dateCompleted
                else if(!changes.completed && currentTodo.dateCompleted === null)
                    changes.dateCompleted = null
                    else if(!changes.completed && currentTodo.dateCompleted !== null)
                        changes.dateCompleted = null
    }

    const todo = await repo.updateTodoById(id, changes)
    return todo
}

export async function deleteTodo(id: string) {
    const deleted = await repo.softDeleteTodoById(id)
    if (!deleted) throw new NotFoundError('Todo not found')
}
