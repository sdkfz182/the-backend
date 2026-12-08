import { describe, test, expect, beforeEach, afterEach, setSystemTime } from 'bun:test'
import { api, createTodo, clearTodos } from './helpers'

// Fixed clock so every date in the tests is exact
const T1 = new Date('2026-01-01T10:00:00.000Z')
const T2 = new Date('2026-01-02T10:00:00.000Z')
const T3 = new Date('2026-01-03T10:00:00.000Z')

const MISSING_ID = 'aaaaaaaaaaaaaaaaaaaaaaaa'

beforeEach(async () => {
    await clearTodos()
    setSystemTime(T1)
})

afterEach(() => {
    setSystemTime() // back to the real clock
})

describe('POST /todos', () => {
    test('creates a todo with defaults', async () => {
        const res = await api('POST', '/todos', { title: 'Buy milk' })

        expect(res.status).toBe(201)
        expect(res.body).toMatchObject({
            title: 'Buy milk',
            completed: false,
            dateCreated: T1.toISOString(),
            dateCompleted: null,
            dateDeleted: null
        })
        expect(res.body._id).toBeString()
    })

    test('trims the title and uppercases the category', async () => {
        const res = await api('POST', '/todos', { title: '  Buy milk  ', category: 'home' })

        expect(res.body.title).toBe('Buy milk')
        expect(res.body.category).toBe('HOME')
    })

    test('does not store missing optional fields', async () => {
        const res = await api('POST', '/todos', { title: 'No extras' })

        expect(res.body).not.toHaveProperty('category')
        expect(res.body).not.toHaveProperty('description')
    })

    test('ignores fields the client is not allowed to set', async () => {
        const res = await api('POST', '/todos', { title: 'Sneaky', completed: true, dateDeleted: '2020-01-01' })

        expect(res.body.completed).toBe(false)
        expect(res.body.dateDeleted).toBeNull()
    })

    test.each([
        ['missing title', {}],
        ['blank title', { title: '   ' }],
        ['description too long', { title: 'x', description: 'a'.repeat(2049) }]
    ])('rejects %s with 400', async (_, body) => {
        const res = await api('POST', '/todos', body)

        expect(res.status).toBe(400)
        expect(res.body.error).toBe('Validation failed')
    })
})

describe('GET /todos', () => {
    test('returns newest first', async () => {
        await createTodo({ title: 'First' })
        setSystemTime(T2)
        await createTodo({ title: 'Second' })

        const res = await api('GET', '/todos')

        expect(res.status).toBe(200)
        expect(res.body.map((t: any) => t.title)).toEqual(['Second', 'First'])
    })

    test('filters by partial, case-insensitive title', async () => {
        await createTodo({ title: 'Buy milk' })
        await createTodo({ title: 'Walk dog' })

        const res = await api('GET', '/todos?title=MILK')

        expect(res.body.map((t: any) => t.title)).toEqual(['Buy milk'])
    })

    test('treats regex characters in title search as plain text', async () => {
        await createTodo({ title: 'Fix (bug)' })
        await createTodo({ title: 'Fix bug' })

        const res = await api('GET', '/todos?title=(bug')

        expect(res.status).toBe(200)
        expect(res.body.map((t: any) => t.title)).toEqual(['Fix (bug)'])
    })

    test('filters by category regardless of case', async () => {
        await createTodo({ title: 'A', category: 'home' })
        await createTodo({ title: 'B', category: 'work' })

        const res = await api('GET', '/todos?category=Home')

        expect(res.body.map((t: any) => t.title)).toEqual(['A'])
    })

    test('filters by completed', async () => {
        const done = await createTodo({ title: 'Done' })
        await createTodo({ title: 'Not done' })
        await api('PATCH', `/todos/${done._id}`, { completed: true })

        const res = await api('GET', '/todos?completed=true')

        expect(res.body.map((t: any) => t.title)).toEqual(['Done'])
    })

    test('rejects an invalid completed value', async () => {
        const res = await api('GET', '/todos?completed=yes')

        expect(res.status).toBe(400)
    })

    test('hides deleted todos', async () => {
        const todo = await createTodo({ title: 'Gone' })
        await api('DELETE', `/todos/${todo._id}`)

        const res = await api('GET', '/todos')

        expect(res.body).toEqual([])
    })
})

describe('GET /todos/:id', () => {
    test('returns the todo', async () => {
        const todo = await createTodo({ title: 'Find me' })

        const res = await api('GET', `/todos/${todo._id}`)

        expect(res.status).toBe(200)
        expect(res.body).toEqual(todo)
    })

    test('returns 400 for a malformed id', async () => {
        const res = await api('GET', '/todos/not-an-id')

        expect(res.status).toBe(400)
    })

    test('returns 404 for an id that does not exist', async () => {
        const res = await api('GET', `/todos/${MISSING_ID}`)

        expect(res.status).toBe(404)
        expect(res.body).toEqual({ error: 'Todo not found' })
    })
})

describe('PATCH /todos/:id', () => {
    test('updates only the fields sent', async () => {
        const todo = await createTodo({ title: 'Old', description: 'keep me' })

        const res = await api('PATCH', `/todos/${todo._id}`, { title: 'New' })

        expect(res.status).toBe(200)
        expect(res.body.title).toBe('New')
        expect(res.body.description).toBe('keep me')
    })

    test('rejects an empty body', async () => {
        const todo = await createTodo()

        const res = await api('PATCH', `/todos/${todo._id}`, {})

        expect(res.status).toBe(400)
    })

    test('returns 404 for an id that does not exist', async () => {
        const res = await api('PATCH', `/todos/${MISSING_ID}`, { title: 'x' })

        expect(res.status).toBe(404)
    })

    test('returns 404 for a deleted todo', async () => {
        const todo = await createTodo()
        await api('DELETE', `/todos/${todo._id}`)

        const res = await api('PATCH', `/todos/${todo._id}`, { title: 'x' })

        expect(res.status).toBe(404)
    })

    describe('dateCompleted', () => {
        test('is set when a todo is completed', async () => {
            const todo = await createTodo()
            setSystemTime(T2)

            const res = await api('PATCH', `/todos/${todo._id}`, { completed: true })

            expect(res.body.completed).toBe(true)
            expect(res.body.dateCompleted).toBe(T2.toISOString())
        })

        test('keeps the original date when an already completed todo is completed again', async () => {
            const todo = await createTodo()
            setSystemTime(T2)
            await api('PATCH', `/todos/${todo._id}`, { completed: true })
            setSystemTime(T3)

            const res = await api('PATCH', `/todos/${todo._id}`, { completed: true })

            expect(res.body.dateCompleted).toBe(T2.toISOString())
        })

        test('is cleared when a todo is marked not completed', async () => {
            const todo = await createTodo()
            await api('PATCH', `/todos/${todo._id}`, { completed: true })

            const res = await api('PATCH', `/todos/${todo._id}`, { completed: false })

            expect(res.body.completed).toBe(false)
            expect(res.body.dateCompleted).toBeNull()
        })

        test('gets a new date when a todo is completed, reopened, then completed again', async () => {
            const todo = await createTodo()
            setSystemTime(T2)
            await api('PATCH', `/todos/${todo._id}`, { completed: true })
            await api('PATCH', `/todos/${todo._id}`, { completed: false })
            setSystemTime(T3)

            const res = await api('PATCH', `/todos/${todo._id}`, { completed: true })

            expect(res.body.dateCompleted).toBe(T3.toISOString())
        })

        test('is not changed by updates that do not touch completed', async () => {
            const todo = await createTodo()
            setSystemTime(T2)
            await api('PATCH', `/todos/${todo._id}`, { completed: true })
            setSystemTime(T3)

            const res = await api('PATCH', `/todos/${todo._id}`, { title: 'Renamed' })

            expect(res.body.dateCompleted).toBe(T2.toISOString())
        })
    })
})

describe('DELETE /todos/:id', () => {
    test('soft deletes the todo', async () => {
        const todo = await createTodo()

        const res = await api('DELETE', `/todos/${todo._id}`)

        expect(res.status).toBe(204)
        expect((await api('GET', `/todos/${todo._id}`)).status).toBe(404)
    })

    test('returns 404 when deleting twice', async () => {
        const todo = await createTodo()
        await api('DELETE', `/todos/${todo._id}`)

        const res = await api('DELETE', `/todos/${todo._id}`)

        expect(res.status).toBe(404)
    })
})

test('unknown routes return 404', async () => {
    const res = await api('GET', '/nothing-here')

    expect(res.status).toBe(404)
    expect(res.body).toEqual({ error: 'Route not found' })
})
