To install dependencies:
```sh
bun install
```

To run:
```sh
bun run dev
```

open http://localhost:3000

Requires `MONGODB_URI` in `.env`.

## Project structure

```
src/
  index.ts                     app setup, route mounting, error handling
  config/db.ts                 MongoDB connection
  schemas/todo.schema.ts       Todo type + request validation (zod)
  routes/todo.routes.ts        HTTP layer
  services/todo.service.ts     business logic
  repositories/todo.repository.ts   database queries
  lib/                         shared helpers (errors, validator)
```

## Endpoints

| Method | Path | Body / Query | Response |
|---|---|---|---|
| GET | `/todos` | `?title=&category=&completed=true\|false` | 200, array of todos |
| GET | `/todos/:id` | | 200 todo, 404 |
| POST | `/todos` | `{ title, description?, category? }` | 201 todo |
| PATCH | `/todos/:id` | any of `{ title, description, category, completed }` | 200 todo, 404 |
| DELETE | `/todos/:id` | | 204, 404 (soft delete) |

Errors are returned as `{ error, details? }`.
