import { HTTPException } from 'hono/http-exception'

export class NotFoundError extends HTTPException {
    constructor(message = 'Resource not found') {
        super(404, { message })
    }
}
