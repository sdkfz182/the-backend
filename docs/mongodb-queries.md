# MongoDB Query Cheat Sheet

Quick reference for querying MongoDB with the Node.js driver. Examples use an arbitrary `plants` collection, so swap in your own names. `db` comes from `db.ts`.

```ts
const plants = db.collection('plants')
```

Databases and collections are created automatically on the first write. There is no `CREATE TABLE` step.

## Create

```ts
await plants.insertOne({ name: 'monstera', water: 'weekly', heightCm: 80, tags: ['indoor'] })
await plants.insertMany([
  { name: 'cactus', water: 'monthly', heightCm: 20, tags: ['desert'] },
  { name: 'fern', water: 'daily', heightCm: 40, tags: ['indoor', 'shade'] },
])
```

`_id` is generated automatically (an `ObjectId`) unless you supply your own.

## Read

```ts
await plants.find().toArray()                                   // all documents
await plants.findOne({ name: 'cactus' })                        // first match, or null
await plants.find({ water: 'weekly', heightCm: { $gt: 50 } }).toArray()   // multiple fields = AND
await plants.find({ water: { $in: ['daily', 'weekly'] } }).toArray()      // one of several values
await plants.find({ $or: [{ heightCm: { $lt: 10 } }, { tags: 'indoor' }] }).toArray()
await plants.find({ tags: 'indoor' }).toArray()                 // matches arrays that contain 'indoor'
await plants
  .find({}, { projection: { name: 1, _id: 0 } })                // only return these fields
  .sort({ heightCm: -1 })                                       // -1 = descending, 1 = ascending
  .skip(0)
  .limit(5)
  .toArray()
```

### Filters

A filter is an object describing what to match, and `{}` matches everything. Several fields in one filter are combined with AND. Operators start with `$`.

| Operator | Meaning | Example |
|---|---|---|
| `$gt` / `$gte` | Greater than / greater than or equal | `{ heightCm: { $gt: 50 } }` |
| `$lt` / `$lte` | Less than / less than or equal | `{ heightCm: { $lt: 10 } }` |
| `$ne` | Not equal | `{ water: { $ne: 'daily' } }` |
| `$in` | Equals one of several values | `{ water: { $in: ['daily', 'weekly'] } }` |
| `$or` / `$and` | Combine conditions (top level of the filter) | `{ $or: [{ ... }, { ... }] }` |

Two more forms: a plain value matches an array that contains it (`{ tags: 'indoor' }`), and nested fields use dot notation (`{ 'care.sun': 'full' }`).

### Shaping results

| Option | Effect |
|---|---|
| `projection` | `1` includes a field, `0` excludes it. `_id` is included unless you set `_id: 0`. |
| `.sort()` | `1` ascending, `-1` descending |
| `.skip()` / `.limit()` | Skip N documents / return at most N (pagination) |

`find()` returns a **cursor**, not an array, so call `.toArray()` to get the documents. `findOne()` returns a single document or `null`.

## Update

```ts
await plants.updateOne({ name: 'cactus' }, { $set: { water: 'weekly' }, $inc: { heightCm: 5 } })
await plants.updateMany({ water: 'daily' }, { $set: { water: 'weekly' } })
```

| Operator | Effect |
|---|---|
| `$set` | Set or change fields |
| `$inc` | Add to a number (negative to subtract) |

The update argument **must use update operators** like `$set`. A plain object makes the driver throw an error. To replace a whole document, use `replaceOne`.

## Delete

```ts
await plants.deleteOne({ name: 'cactus' })
await plants.deleteMany({ heightCm: { $lt: 5 } })
```

## Count

```ts
await plants.countDocuments({ water: 'weekly' })
```

## Return values

| Method | Useful properties on the result |
|---|---|
| `insertOne` | `acknowledged`, `insertedId` |
| `insertMany` | `insertedCount`, `insertedIds` |
| `updateOne` / `updateMany` | `matchedCount`, `modifiedCount` |
| `deleteOne` / `deleteMany` | `deletedCount` |

## Gotchas

- **Ids from URLs are strings, but stored ids are `ObjectId`s.** Convert before querying by `_id`, and check validity first so a bad id gives a "not found" instead of a crash:

  ```ts
  import { ObjectId } from 'mongodb'

  if (ObjectId.isValid(id)) {
    await plants.findOne({ _id: new ObjectId(id) })
  }
  ```

- **`insertOne` mutates the object you pass in**, adding the generated `_id` to it.
- **`undefined` is stored as `null` by default.** Spread the input (`{ ...data }`) so absent fields never become keys.
- **`{ field: null }` matches both `null` and missing fields.** This is handy for soft deletes (`{ dateDeleted: null }`).
- **A missing field and a `null` field are not the same thing**, even though that filter matches both.
