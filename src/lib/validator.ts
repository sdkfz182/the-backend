// zValidator with a consistent error shape: { error, details: [{ path, message }] }

import { zValidator } from '@hono/zod-validator'
import type { ValidationTargets } from 'hono'
import type { ZodType } from 'zod'

export const validate = <T extends ZodType, Target extends keyof ValidationTargets>(target: Target, schema: T) =>
    zValidator(target, schema, (result, c) => {
        if (!result.success) {
            const details = result.error.issues.map(i => ({ path: i.path.join('.'), message: i.message }))
            return c.json({ error: 'Validation failed', details }, 400)
        }
    })
