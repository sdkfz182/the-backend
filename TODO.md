# TODO

Known design issues to address later. Ordered by priority.

## Small, affects API behavior

- [ ] **Re-completing a todo resets `dateCompleted`**
  `PATCH {completed: true}` on a todo that's already done overwrites `dateCompleted` with the current time.

- [ ] **`description` and `category` can't be cleared**
  PATCH can set these fields but never remove them.

- [ ] **Responses use MongoDB's field names**
  Clients get `_id` and the internal `dateDeleted` field.

## Larger, for when the project grows

- [ ] **No pagination on `GET /todos`**
  Every todo is returned in one response.

- [ ] **No indexes**
  Filters on `dateDeleted`, `category` and `completed` scan the whole collection.
  Note: the partial, case-insensitive title search can't use a normal index anyway.

- [ ] **Deleted todos stay in the database forever**
  There's no restore endpoint and no cleanup.
  Decide: add `POST /todos/:id/restore` (trash/undo feature) or switch to a plain hard delete.

- [ ] **Database connects only once, at startup**
  The app crashes if MongoDB is down when it starts, and the connection is never closed on shutdown.

- [ ] **No automated tests**
  Nothing checks the endpoints automatically; everything so far was tested by hand.
