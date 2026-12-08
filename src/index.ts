import { Hono } from 'hono'
import { logger } from 'hono/logger'
import { HTTPException } from 'hono/http-exception'
import todoRoutes from './routes/todo.routes'

const app = new Hono()

// Skip request logs when running tests (bun test sets NODE_ENV=test)
if (process.env.NODE_ENV !== 'test') app.use(logger())

app.get('/', (c) => c.json({ status: 'ok' }))

app.route('/todos', todoRoutes)

app.notFound((c) => c.json({ error: 'Route not found' }, 404))

app.onError((err, c) => {
    if (err instanceof HTTPException) {
        return c.json({ error: err.message }, err.status)
    }
    console.error(err)
    return c.json({ error: 'Internal server error' }, 500)
})

export default app
