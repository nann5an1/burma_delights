---
name: db-design-review
description: Evaluate the project's database design (Prisma schema, tables, relations, indexes, constraints, RLS) and whether it fits the project's API routes and use cases, then report concrete problems with fixes. Use when the user asks to review, audit, evaluate, or critique the database design, schema, data model, or tables, or asks whether the schema supports the API or features.
---

# Database design review

Evaluate the database design and report findings ranked by severity. **Read-only by default**: don't edit the schema or run migrations unless the user asks.

## 1. Gather context

- Schema: `src/prisma/contract.prisma` (Prisma 8). Also read `prisma.config.ts` (root), `src/prisma/prisma.config.ts`, `src/prisma/db.ts`, and `contract.json`/`contract.d.ts` when they matter.
- Migrations: `migrations/`. This is where the RLS policies, check constraints and raw SQL live.
- API: every `app/api/**/route.ts`. Auth routes are in `app/api/(auth)/` (Cognito sign-in, sign-up, confirm, refresh and resend); game data is in `app/api/me/**`. Also read helpers in `lib/` and `src/` that the routes call.
- Before judging any syntax (`@@rls`, `index: false`, `precision:`), check the Prisma 8 docs in `node_modules/prisma` / `node_modules/@prisma`. Don't assume older Prisma behaviour.
- See how the tables are used: grep `app/api/**` and `src/**` for each model's queries (`findMany`, `where`, `orderBy`, `include`, `upsert`, transactions). A design is only good or bad relative to the queries run against it.
- If the user names a focus (one table, performance, security), go deep there and skim the rest.

## 2. Checklist

For every model, check:

**Keys and identity**
- Each table has a primary key of the right type. BigInt autoincrement is fine; look for ids exposed in URLs that could be enumerated.
- Natural or external keys (e.g. auth `USER_SUB`) are `@unique`. Is nullable-unique really intended?
- Join tables have a composite PK or unique constraint, so the same pair can't be stored twice.

**Columns and nullability**
- Columns are nullable only when they should be. Flag `String?` on fields the app always needs (e.g. `NAME`).
- Types fit the data: money and quantities aren't floats, timestamps are timestamptz-appropriate, enums are used for small fixed value sets instead of free strings.
- Defaults (`now()`, booleans, status) are present; `updatedAt` exists where rows change.
- Paired ranges such as `FESTIVAL_FROM`/`FESTIVAL_TO` need a check constraint (from <= to) or a note that the app enforces it.

**Relations and integrity**
- Every relation has a foreign key, and its `onDelete`/`onUpdate` behaviour is deliberate (Cascade, Restrict or SetNull). Flag orphan risks.
- Self-relations (e.g. `UNLOCK_AFTER_DISH_ID`) can't form cycles, or the app guards against them.
- Many-to-many relations are modelled correctly, and join tables carry their own attributes (quantity, order).

**Normalization**
- No repeated or derived data that can drift (totals, counts, copied names) unless it's a documented denormalization for performance.
- No multi-value strings or JSON blobs that should be rows.

**Indexes and performance**
- Every FK column used in `where`/`include` has an index. Flag `index: false` on relations that are queried.
- Compound indexes match real query patterns (column order follows filters, then sort).
- Look for unbounded `findMany` on large tables and N+1 patterns in the route handlers.

**Security and multi-tenancy**
- RLS (`@@rls`) is enabled on user-owned tables, and the policies actually scope rows to the user (find the policy SQL or migrations; if they can't be found, say that RLS can't be verified).
- Per-user tables (sessions, medals, progress) link to `PLAYERS`, and API routes can't read or write another player's rows.
- No secrets or PII stored unnecessarily.

**Naming and maintainability**
- Naming is consistent. The current inferred field names (`dISHESID`, `nAME`) are awkward; suggest camelCase fields with `@map` to the existing DB columns, which changes nothing in the database.
- Model names: plural UPPERCASE versus singular PascalCase with `@@map`.
- Migration and drift: does the schema match the live DB and migrations?

**Domain fit**
- Does the model support the app's features (progress, unlocks, festivals, medals, cooking sessions)? Flag missing constraints that let invalid states exist, e.g. duplicate medals per player and dish, or sessions with no end state.

## 3. API and use-case fit

Check that the schema serves the API and the product it backs, not just that it's well formed in isolation.

**a. List the use cases.** Build a table of every use case, with its source:
- *Implemented*: one row per route and HTTP method. Note its inputs (params, body, auth identity such as `USER_SUB`), the response it returns, and the DB operations it runs.
- *Implied*: features the schema clearly exists for but no route serves yet (e.g. starting or finishing a cooking session, awarding medals, unlocking the next dish, festival-only dishes, leaderboards).
- *Unclear*: if it isn't clear whether a feature is planned, ask the user instead of guessing. Ask once, listing every unclear item together.

**b. Map each route to the schema.** For each route, check:
- **Data availability**: every field in the response exists, or can be derived with a cheap query. Flag responses that need N+1 queries, in-memory filtering, or multiple round trips that a relation or index would remove.
- **Identity mapping**: the authenticated user (Cognito `sub`) resolves to a `PLAYERS` row in one indexed lookup. Check what happens on first sign-in when no `PLAYERS` row exists yet: is it created on sign-up, on confirm, or lazily? Flag races, such as two concurrent requests both creating a player.
- **Writes and atomicity**: multi-row writes (finish session, then award medal, then unlock dish) run in a transaction, and unique constraints make retries idempotent (use `upsert` or a conflict target).
- **Validation alignment**: the database enforces the same rules the route assumes (non-null, unique, FKs, ranges). Flag rules that exist only in TypeScript.
- **Authorization**: every query for `/me/**` filters by the current player (or RLS does it), and no route accepts a client-supplied player id it doesn't check.
- **Response contract**: BigInt ids are serialized safely (JSON can't hold BigInt), and nullable columns don't leak `null` where the client expects a value.

**c. Check each use case against the schema.** For each implemented or implied use case, ask whether the schema can support it without a redesign. Flag missing tables, columns or states. For example, "progress" may need a per-player, per-dish status or best score; festival dishes need time-zone-aware windows; unlock chains need a starting dish.

**d. Check the reverse direction.** Flag tables and columns no route uses or plausibly will use (dead schema), and routes that touch tables in ways the design didn't intend.

## 4. Report

Use this format:

```
## Database design review — <scope>

**Summary:** 2–3 sentences on overall health and the top risk.

### Findings (most severe first)
| # | Severity | Table.column | Issue | Impact | Fix |
|---|----------|--------------|-------|--------|-----|

Severity: Critical (data loss, security, or corruption) · High (integrity or performance bug likely) · Medium (design debt) · Low (naming or style).

### API and use-case fit
| Use case / route | Source (implemented/implied) | Tables used | Supported? (yes / partly / no) | Gap and fix |
|------------------|------------------------------|-------------|--------------------------------|-------------|

Then add the identity-mapping notes, the atomicity notes, and any dead schema.

### Suggested schema changes
<Prisma diff snippets for the top fixes, plus a migration note if any change is data-destructive>

### Verified OK
<short list of things checked and found sound>

### Couldn't verify
<e.g. RLS policies or live-DB drift>
```

Base every finding on a specific line of the schema or a specific query in the code, and cite it as `path:line`. Skip generic advice that doesn't apply to this schema.
