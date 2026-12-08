import app from '../src/index'
import { db } from '../src/config/db'

// Sends a request straight to the Hono app (no server or port needed)
export async function api(method: string, path: string, body?: unknown) {
    const res = await app.request(path, {
        method,
        headers: body === undefined ? undefined : { 'content-type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body)
    })
    const text = await res.text()
    return { status: res.status, body: text ? JSON.parse(text) : null }
}

export async function createTodo(data: Record<string, unknown> = { title: 'Test todo' }) {
    const res = await api('POST', '/todos', data)
    if (res.status !== 201) throw new Error(`createTodo failed: ${JSON.stringify(res.body)}`)
    return res.body
}

export async function clearTodos() {
    await db.collection('todolist').deleteMany({})
}
