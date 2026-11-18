# Database design review: Burma Delights

- **Date:** 2026-11-18
- **Scope:** the full schema ([src/prisma/contract.prisma](../src/prisma/contract.prisma), Prisma 8 / `@prisma/orm-postgres`), plus how well it fits the API routes in `app/api/**` and the planned game features.
- **Method:** the `/db-design-review` project skill ([.claude/skills/db-design-review/SKILL.md](../.claude/skills/db-design-review/SKILL.md)).
- **Evaluated:** 2026-11-18. Every finding was checked against the contract, the code and the Prisma 8 docs. Corrections are marked **[corrected]** where they apply. The approved decisions, and the gaps this review missed, are in [§8](#8-evaluation-and-decisions-2026-11-18).

---

## 1. Summary

The basic structure is sound. Catalog tables (`DISHES`, `INGREDIENTS`, `DISH_INGREDIENTS`) are cleanly separated from per-player tables (`COOKING_SESSIONS`, `MEDALS`). Every relation has a real foreign key, and every timestamp is `timestamptz`.

The main weakness is that **the database enforces almost no rules**:

- Every foreign key column is nullable.
- There are no compound unique constraints (for example, one medal per player and dish).
- There are no indexes besides the primary keys and `PLAYERS.USER_SUB`.
- There are no check constraints.
- Row-level security is turned on but has **no policies**.

There is one outright type bug: `COOKING_SESSIONS.PAUSED_TOTAL_MS` is a timestamp, not a number.

The API built so far (auth and `GET /me/progress`) mostly works with the schema. The features still to come (cooking sessions, medals, unlocks) need the fixes below **before** they're built.

### Status at a glance

| Severity | Open | Partly fixed | Fixed |
|---|---|---|---|
| High | 3 | 1 | 1 |
| Medium | 7 | 1 | — |
| Low | 3 | — | — |

**[corrected]** The counts first published here (High 4/–/1, Medium 6/2/–) didn't match the findings. H4 is partly fixed, and only M1 is partly fixed among the Medium findings. After evaluation, H3 and H4 drop to Low (see §8).

---

## 2. Findings (most severe first)

Severity: **Critical** (data loss, security or corruption) · **High** (integrity or performance bug likely) · **Medium** (design debt) · **Low** (naming or style).

### High

#### H1. `COOKING_SESSIONS.PAUSED_TOTAL_MS` is a timestamp, not a duration (open)
- **Where:** [contract.prisma:38](../src/prisma/contract.prisma#L38). The contract stores it as `pg/timestamptz`.
- **Issue:** The name says it holds total paused time in milliseconds, but the column type is `DateTime`.
- **Impact:** Pause time can't be stored or added up, so the timer for resuming a session can't be built on this column.
- **Fix:** `pAUSEDTOTALMS BigInt @default(0) @map("PAUSED_TOTAL_MS")`. No route uses it yet, so dropping and re-adding the column is safe.

#### H2. A player can have more than one medal for the same dish (open)
- **Where:** [contract.prisma:74-86](../src/prisma/contract.prisma#L74-L86) and [progress/route.ts:38-41](../app/api/me/progress/route.ts#L38-L41).
- **Issue:** Nothing makes `(PLAYER_ID, DISH_ID)` unique. `/me/progress` builds a map of medals by dish, so whichever row is read last wins, and the query has no sort order.
- **Impact:** The medal shown is effectively random, and `totals.medals` counts duplicates.
- **Fix:** Add `@@unique([pLAYERID, dISHID])` and award medals with an upsert that keeps the best tier. If every attempt should be kept, store attempts in their own table and keep the best medal in `MEDALS` (see question Q1).

#### H3. Row-level security is on, but has no policies (open)
- **Where:** `@@rls` on every model ([contract.prisma:17](../src/prisma/contract.prisma#L17), 28, 47, 58, 70, 85, 95). `@@rls` maps to `rlsEnabled()`, which only turns row-level security on ([contract-builder.d.mts:121-125](../node_modules/@prisma/orm-postgres/dist/contract-builder.d.mts#L121-L125)). The contract snapshot contains no `policy_*` entries.
- **Issue:** The app still reads data through `SUPABASE_URL` ([db.ts](../src/prisma/db.ts)), so that connection's database user must bypass row-level security.
- **Impact:** The database gives no per-player isolation. Every `/me/**` query depends on the app code remembering to filter by player. Any other client connecting with Supabase's public key sees nothing.
- **Fix:** Choose one approach and document it:
  - (a) Write policies: `policy_select`, `policy_insert` and `policy_update` on `MEDALS` and `COOKING_SESSIONS`, each limited to the row's player sub.
  - (b) Declare that only the server talks to the database, and send every `/me` query through one helper that adds the player filter.

  This becomes **Critical** if a browser ever queries Supabase directly (see Q4).
- **[corrected] Severity: Low.** Row-level security with no policies blocks *every* row for Supabase's `anon` and `authenticated` roles, which is the safe default for an app where only the server talks to the database. Option (a) doesn't fit this app: policies rely on `auth.uid()`, which comes from Supabase Auth, and players sign in with Cognito. **Decision: option (b).** No browser Supabase client exists, and the unused `@supabase/supabase-js` package is being removed.

#### H4. Confirming an account updates rows by email, which isn't unique (partly fixed)
- **Where:** [lib/account.ts:13-15](../lib/account.ts#L13-L15) and [contract.prisma:93](../src/prisma/contract.prisma#L93).
- **Already fixed:** [lib/validation.ts:5](../lib/validation.ts#L5) now trims and lowercases emails, so differences in capitalization no longer slip past. A missed confirm is also repaired at sign-in by `recordSignIn`.
- **Still open:** `markAccountConfirmed` runs `updateAll` matching on `EMAIL`, and `EMAIL` isn't unique. If a Cognito user is deleted and the same email signs up again, both `USERDETAILS` rows get marked confirmed.
- **Fix:** Add `@unique` on `eMAIL`, or match the update on `SUB` (Cognito's `AdminGetUser`, or the sub saved during sign-up).
- **[corrected] Severity: Low. Both proposed fixes are rejected.**
  - A unique `EMAIL` would *cause* a bug. After a Cognito user is deleted and the same email signs up again, the new sub's row would clash with the old email, and every later sign-in would fail with a 500.
  - `AdminGetUser` needs AWS credentials the app doesn't have.
  - **Decision:** the confirm route stops writing to the database. Only confirmed users can sign in, and sign-in already records the email as verified. This finding goes away once M1 merges the tables.

#### H5. Two sign-ins at once could fail creating the player (fixed)
- **Was:** sign-in looked for the player and then created one in a separate step. Two sign-ins at the same moment broke the unique rule on `USER_SUB` and returned a 500.
- **Now:** [lib/account.ts:27-31](../lib/account.ts#L27-L31) upserts with `conflictOn: { uSERSUB }`. Nothing left to do.

### Medium

#### M1. `USERDETAILS` and `PLAYERS` both store the same identity (partly fixed)
- **Where:** [contract.prisma:20-29](../src/prisma/contract.prisma#L20-L29) and [88-96](../src/prisma/contract.prisma#L88-L96).
- **Already fixed:** `recordSignIn` upserts both tables at every sign-in, which fills in any rows that sign-up or confirm failed to write.
- **Still open:** both tables are keyed by the Cognito sub, with no foreign key between them. `PLAYERS.USER_SUB` is nullable.
- **Fix:** Merge them into one `PLAYERS` table (email, last login, email-verified flag), or make `PLAYERS.USER_SUB` `NOT NULL` with a foreign key to `USERDETAILS.SUB`.

#### M2. Nullable foreign keys with no indexes (open)
- **Where:** every `PLAYER_ID`, `DISH_ID` and `INGREDIENT_ID` column. All the relations use `index: false`, and every table's contract shows `"indexes": []`.
- **Impact:** Medals and sessions with no player or dish can exist. `MEDALS.where(pLAYERID.in(...))` ([progress/route.ts:31-34](../app/api/me/progress/route.ts#L31-L34)) scans the whole table.
- **Fix:** Make these columns `NOT NULL`. Add `@@index([pLAYERID])` on `MEDALS` and `COOKING_SESSIONS` (the compound unique constraints from H2 and M4 act as indexes too).

#### M3. Dish names double as the public id but aren't unique or required (open)
- **Where:** [contract.prisma:6](../src/prisma/contract.prisma#L6), [progress/route.ts:72](../app/api/me/progress/route.ts#L72) and [80](../app/api/me/progress/route.ts#L80).
- **Issue:** The `id` and `lockedBy` values in the API response are the dish name, falling back to the numeric id when the name is empty.
- **Impact:** Two dishes with the same name collide on the client, and renaming a dish changes its id.
- **Fix:** Add `sLUG String @unique @map("SLUG")` (not null) to use as the public id, and make `NAME` required.

#### M4. Ingredient rows can repeat, and quantities have no unit (open)
- **Where:** [contract.prisma:61-72](../src/prisma/contract.prisma#L61-L72).
- **Issue:** Nothing stops the same ingredient being listed twice for a dish. `QTY` is a whole number (`BigInt`) with no unit.
- **Fix:** Add `@@unique([dISHID, iNGREDIENTID])`. Use `Decimal` for `QTY` with a `UNIT` column, or document that quantity means a simple count.

#### M5. Cooking-session state is loosely typed (open)
- **Where:** [contract.prisma:31-49](../src/prisma/contract.prisma#L31-L49).
- **Issue:**
  - `SESSION_STATUS` is free text and can be null.
  - Nothing stops a player having several active sessions.
  - `STEP_IDX` is a `BigInt`.
  - `UPDATED_AT` has no default and nothing updates it automatically.
- **Impact:** The app can't reliably find "the" current run, which is why `activeRun` is hard-coded to `null` ([progress/route.ts:95](../app/api/me/progress/route.ts#L95)).
- **Fix:**
  - Make status an enum (`active`, `paused`, `served`, `abandoned`) that isn't nullable.
  - Add a partial unique index on `("PLAYER_ID") WHERE "SESSION_STATUS" IN ('active','paused')`, written as raw SQL in a migration.
  - Use `Int` for `STEP_IDX`, and give `UPDATED_AT` a default that's updated on every write.
- **[corrected]**
  - The proposed statuses don't match the game, which moves from market to kitchen to serve. Use `shopping | cooking | serving | served | abandoned`.
  - "Paused" isn't a status. It's recorded by `PAUSED_AT` being set, so a player can pause in any phase.
  - The one-active-session index becomes `WHERE "SESSION_STATUS" NOT IN ('served','abandoned')`.
  - All of this can be written in `contract.prisma` (a text enum, a partial `@@index(..., unique: true, where: sql\`...\`)`, and `@onCreate(now()) @onUpdate(now())`), so no raw SQL is needed.

#### M6. The festival window has no `FROM <= TO` check (open)
- **Where:** [contract.prisma:8-9](../src/prisma/contract.prisma#L8-L9).
- **Impact:** If the dates are entered backwards, the dish stays `festival-closed` forever, with no warning.
- **Fix:** Add `CHECK ("FESTIVAL_FROM" IS NULL OR "FESTIVAL_TO" IS NULL OR "FESTIVAL_FROM" <= "FESTIVAL_TO")` in a raw SQL migration.

#### M7. Unlock chains can form loops (open)
- **Where:** [contract.prisma:7](../src/prisma/contract.prisma#L7) and [14](../src/prisma/contract.prisma#L14).
- **Issue:** The self-relation allows A unlocks after B and B unlocks after A, or a dish that unlocks after itself. No delete behaviour is set, so the default is `NO ACTION`.
- **Impact:** A loop locks both dishes permanently, and deleting a dish that others unlock after fails.
- **Fix:** Add `CHECK ("UNLOCK_AFTER_DISH_ID" <> "DISHES_ID")`, validate the whole chain when editing dishes, and set `onDelete: SetNull` explicitly.
- **[corrected]**
  - Prisma 8's default delete behaviour is `Restrict`, not `NO ACTION` ([contract.md](../node_modules/@prisma/orm-postgres/skills/prisma-8/references/contract.md), "the default is `Restrict`"). In practice they behave the same.
  - **`SetNull` is rejected.** Deleting a prerequisite dish would quietly unlock every dish that depends on it. Keep `Restrict`.
  - The no-self-unlock check is kept. Longer loops are checked by the seed script, since we control the dish data.

#### M8. Medal tiers have no defined meaning (open)
- **Where:** [contract.prisma:78-79](../src/prisma/contract.prisma#L78-L79).
- **Issue:** `TIER_RANK` and `SCORE` are nullable `BigInt`s, and the API sends the tier as `String(tIERRANK)`, so the client has to guess what each number means.
- **Fix:** Make `TIER_RANK` an enum, or an `Int` with a check such as 1–3, and not nullable. Make `SCORE` an `Int`.

### Low

#### L1. `USERDETAILS.STATUS` doesn't say what it means (open)
It actually means "email confirmed". Rename the field to `eMAILVERIFIED` and keep the column through `@map("STATUS")` (or rename the column too).

#### L2. Field and model names are hard to read (open)
The inferred field names (`dISHESID`, `pLAYERID`) and plural uppercase model names make the code harder to read. Use camelCase fields (`id`, `playerId`) and PascalCase models (`Dish` with `@@map("DISHES")`). Only the TypeScript names change, so the database needs no migration.

#### L3. `/me/progress` loads the player as a list (open)
[progress/route.ts:21-24](../app/api/me/progress/route.ts#L21-L24) gets the player with `.all()` and then uses `.in(playerIds)`, although `USER_SUB` is unique. Fetch a single row instead and filter medals with `pLAYERID: player.pLAYERSID`.

---

## 3. API and use-case fit

### Routes and use cases

| Use case / route | Source | Tables | Supported? | Gap and fix |
|---|---|---|---|---|
| `POST /api/auth/signup` | implemented | USERDETAILS | yes | Upserts the row, and logs a failed database write instead of failing the request. |
| `POST /api/auth/confirm` | implemented | USERDETAILS | partly | Matches on email, which isn't unique (H4). |
| `POST /api/auth/signin` | implemented | USERDETAILS, PLAYERS | yes | Upserts both tables (H5 fixed). The two upserts aren't in one transaction, but both are safe to re-run. |
| `POST /api/auth/refresh`, `/resend`, `/signout` | implemented | none | yes | No database access. |
| `GET /api/me/progress` | implemented | DISHES, PLAYERS, MEDALS | partly | Shows a random medal when there are duplicates (H2). The public id is the dish name (M3). The player is loaded as a list (L3). `activeRun` is always `null` (M5). |
| Start, pause, resume and serve a cooking session | implied | COOKING_SESSIONS | partly | Pause time has the wrong type (H1). Status is free text and nothing ensures a single active session (M5). |
| Award a medal and unlock the next dish | implied | MEDALS, DISHES | partly | Needs the unique constraint and best-medal upsert (H2). Serving the dish, awarding the medal and unlocking the next one must happen in **one transaction**. |
| Show a dish's ingredients and "not needed" hints | implied | DISH_INGREDIENTS, INGREDIENTS | yes, with caveats | Duplicate rows and missing units (M4). |
| Festival-only dishes | implied | DISHES | yes | Time zones are handled correctly (timestamptz). Add the from ≤ to check (M6). |
| Leaderboard | unclear | MEDALS | unknown | Would need an index on `(DISH_ID, SCORE DESC)` (Q2). |

### Linking a signed-in user to a player
- The Cognito `sub` from the verified access token ([lib/auth.ts](../lib/auth.ts)) maps to `PLAYERS` through the unique index on `USER_SUB`, which is efficient.
- The player row is created lazily at the first sign-in, safely, with an upsert.
- `/me/progress` handles a missing player correctly by returning empty medals.
- No route accepts a player id from the client. The player always comes from the token.

### All-or-nothing writes
- No route uses a transaction yet. The flows still to be built (serve, then award medal, then unlock) must use one.
- `recordSignIn` runs two separate upserts. Each is safe to repeat, so that's acceptable, though one transaction would be cleaner.

### Unused schema
These aren't used by any route yet: `COOKING_SESSIONS` (the whole table), `INGREDIENTS`, `DISH_INGREDIENTS`, `MEDALS.SCORE`, `MEDALS.EARNED_AT`, and `INGREDIENTS.NOT_NEEDED_HINT`. This review assumes they're all planned.

---

## 4. Suggested schema changes

```prisma
model PLAYERS {
  pLAYERSID BigInt   @id(map: "PLAYERS_pkey") @default(autoincrement()) @map("PLAYERS_ID")
  uSERSUB   String   @unique(map: "PLAYERS_USER_SUB_key") @map("USER_SUB")   // NOT NULL (M1)
  // ...
}

model DISHES {
  dISHESID BigInt @id(map: "DISHES_pkey") @default(autoincrement()) @map("DISHES_ID")
  sLUG     String @unique @map("SLUG")                                       // M3
  nAME     String @map("NAME")                                               // NOT NULL (M3)
  // ...
}

enum SessionStatus { active paused served abandoned }

model COOKING_SESSIONS {
  // ...
  dISHID        BigInt        @map("DISH_ID")                                // NOT NULL (M2)
  pLAYERID      BigInt        @map("PLAYER_ID")                              // NOT NULL (M2)
  sESSIONSTATUS SessionStatus @default(active) @map("SESSION_STATUS")       // M5
  sTEPIDX       Int           @default(0) @map("STEP_IDX")                   // M5
  pAUSEDTOTALMS BigInt        @default(0) @map("PAUSED_TOTAL_MS")            // H1: was DateTime
  @@index([pLAYERID])
  @@map("COOKING_SESSIONS")
}

model DISHINGREDIENTS {
  // ...
  dISHID       BigInt @map("DISH_ID")                                        // NOT NULL
  iNGREDIENTID BigInt @map("INGREDIENT_ID")                                  // NOT NULL
  @@unique([dISHID, iNGREDIENTID])                                           // M4
  @@map("DISH_INGREDIENTS")
}

model MEDALS {
  // ...
  pLAYERID BigInt @map("PLAYER_ID")                                          // NOT NULL
  dISHID   BigInt @map("DISH_ID")                                            // NOT NULL
  tIERRANK Int    @map("TIER_RANK")                                          // M8
  @@unique([pLAYERID, dISHID])                                               // H2
}

model USERDETAILS {
  // ...
  eMAIL String @unique @map("EMAIL")                                         // H4
}
```

**[corrected]** This section first said these rules "can't be expressed in the schema file". That's wrong for Prisma 8. `@@check(expression: sql\`...\`, name: "...")`, partial `@@index([...], unique: true, where: sql\`...\`, name: "...")` and text-backed `enum` blocks with an automatic CHECK are all supported in `contract.prisma`. The SQL below shows what the database will get, not a hand-written migration. It's still written against the old statuses; see M5's correction for the approved list.

```sql
ALTER TABLE "DISHES" ADD CONSTRAINT "DISHES_festival_window_chk"
  CHECK ("FESTIVAL_FROM" IS NULL OR "FESTIVAL_TO" IS NULL OR "FESTIVAL_FROM" <= "FESTIVAL_TO");   -- M6
ALTER TABLE "DISHES" ADD CONSTRAINT "DISHES_no_self_unlock_chk"
  CHECK ("UNLOCK_AFTER_DISH_ID" IS NULL OR "UNLOCK_AFTER_DISH_ID" <> "DISHES_ID");                 -- M7
CREATE UNIQUE INDEX "COOKING_SESSIONS_one_active_per_player"
  ON "COOKING_SESSIONS" ("PLAYER_ID") WHERE "SESSION_STATUS" IN ('active', 'paused');              -- M5
```

### Migration notes
- **Check existing data first.** Before adding `NOT NULL` or unique constraints, query for nulls and duplicates (medals per player and dish, ingredients per dish, emails) and clean them up, or the migration will fail.
- **Retyping `PAUSED_TOTAL_MS` deletes its data.** That's safe only while nothing writes to it.
- **New required columns on existing rows.** `DISHES.SLUG` needs a backfill (for example, generated from `NAME`) before it can be made `NOT NULL`.
- **Code to update afterwards.**
  - [progress/route.ts](../app/api/me/progress/route.ts): use `SLUG` as the id and load the player as a single row.
  - [lib/account.ts](../lib/account.ts): if H4 is fixed by matching on `SUB`, update `markAccountConfirmed` to match.

### Suggested order
1. H1 and H2 (small changes, needed before building sessions and medals).
2. H3 (choose a row-level security approach).
3. M2 and M5 (constraints and indexes for the session and medal flows).
4. Everything else.

---

## 5. Verified OK
- Every relation has a foreign key.
- All timestamps are stored with time zones (`pg/timestamptz`), which suits festival windows.
- The `COOKING_SESSIONS` id is a UUID (`gen_random_uuid()`), so session ids in URLs can't be guessed.
- `PLAYERS.USER_SUB` is unique, and sign-in creates the player safely with an upsert.
- Sign-up, confirm and sign-in tolerate a failed database write and repair it at sign-in.
- Emails are trimmed and lowercased before they reach the database.
- `/me/progress` takes the player from the verified access token, never from the request, and converts `BigInt` ids to strings before sending JSON.

## 6. Couldn't verify
- ~~**Which database user `SUPABASE_URL` connects as.**~~ **[resolved 2026-11-18]** It's `postgres`, with `BYPASSRLS` (see §8).
- **Whether the schema matches the live database.** There's only one migration snapshot (`migrations/snapshots/f3cd108d…`) and no SQL history.
- ~~**How the conflict key is chosen for the `USERDETAILS` upsert.**~~ **[resolved]** The ORM's type documentation for `upsert` says: "omit to use the model's primary key". So it's `SUB`.

## 7. Open questions
1. **Q1:** Should medals keep every attempt, or only the best one per dish? This decides between the H2 fix and a separate table for attempts.
2. **Q2:** Is a leaderboard planned? It would need an index on `SCORE`.
3. **Q3:** Should a player be able to have more than one active cooking session? This decides the M5 index.
4. **Q4:** Is Supabase only ever accessed from your server, or will a browser client query it directly? If a browser will, H3 is **Critical**.

**Answers (2026-11-18):**
- **Q1:** keep only the best medal per player and dish. Every served session keeps its own score, which gives the attempt history.
- **Q2:** no leaderboard; it isn't in the design.
- **Q3:** one active session per player.
- **Q4:** only the server accesses the database.

---

## 8. Evaluation and decisions (2026-11-18)

### Decision per finding

| # | Finding correct? | Decision |
|---|---|---|
| H1 | Yes | **Apply.** `PAUSED_TOTAL_MS BigInt @default(0)`. Drop and re-add the column, since nothing writes to it. |
| H2 | Yes | **Apply.** `@@unique([player, dish])`. Upsert only when the new tier is better. |
| H3 | Yes, but Low | **Document only.** Database access is server-only. RLS stays on with no policies (deny-all for the public roles). Remove `@supabase/supabase-js`. |
| H4 | Yes, but Low | **Rejected the proposed fixes.** The confirm route stops writing to the database. Goes away with M1. |
| H5 | Fixed | Nothing to do. |
| M1 | Yes | **Apply: merge `USERDETAILS` into `PLAYERS`.** Add `EMAIL`, `LAST_LOGIN` and `EMAIL_VERIFIED`, make `USER_SUB` required, copy the existing rows across, then drop `USERDETAILS`. |
| M2 | Yes | **Apply.** Make the foreign keys `NOT NULL` and index the player columns. |
| M3 | Yes | **Apply.** Add a required, unique `SLUG`. It's also used in URLs (`/book/mohinga`). |
| M4 | Yes | **Apply the unique key, and drop `QTY`.** The game lists ingredients, not quantities. |
| M5 | Yes | **Apply, with the corrected statuses** (see M5). |
| M6 | Yes | **Apply** with `@@check`. |
| M7 | Mostly | **Apply the self-unlock check and keep `Restrict`.** `SetNull` is rejected. |
| M8 | Yes | **Apply.** `TIER_RANK Int` with a 1–3 check (1 = gold). `SCORE Int`. Neither nullable. |
| L1 | Yes | Covered by M1. The field becomes `EMAIL_VERIFIED`. |
| L2 | Yes | **Apply now.** Rename to camelCase fields and PascalCase models with `@map` and `@@map`. Only the TypeScript names change; the database stays the same. |
| L3 | Yes | Apply when the game routes are built. |

### Gaps this review missed

The review only checked the routes that exist today. The planned cooking-session routes (`/api/cooking-sessions/**`) need tables and columns that don't exist yet:

- **Basket:** a table of the ingredients in each session's basket, keyed by (session, ingredient). Without it, the basket `PUT` and `DELETE` routes can't be built.
- **Market:**
  - a flag on `DISH_INGREDIENTS` saying whether an item is required or a look-alike
  - a wrong-pick hint for each dish, because a hint like "this dish wants ginger" depends on the dish
  - the stall that sells each ingredient
  - a wrong-pick count on the session
- **Kitchen:** recipe steps for each dish, and the result of each step in a session (when it finished and whether it was correct). "On time" can only be trusted if the server records this.
- **Serve and medal:** the garnishes each dish allows, the garnishes picked in each session, and the session's score breakdown.
- **Recipe book:** each dish's description, story, Grandma's line, sort order and festival name.
- **All-or-nothing writes:** serving a dish, awarding the medal and unlocking the next dish must happen in one transaction, guarded so it can't run twice.

### Before migrating

Read-only checks were run on 2026-11-18, inside a `READ ONLY` transaction and returning counts only.

| Check | Result |
|---|---|
| Role the app (`SUPABASE_URL`) and migrations (`DIRECT_URL`) connect as | `postgres`: not a superuser, **`BYPASSRLS = true`**. This confirms H3's assumption. |
| Table owner, RLS, policies | All 7 tables are owned by `postgres`. RLS is on but not forced, and there are 0 policies. |
| Row counts | DISHES 1, PLAYERS 1, USERDETAILS 1. INGREDIENTS, DISH_INGREDIENTS, COOKING_SESSIONS and MEDALS are all 0. |
| Nulls in columns that become `NOT NULL` | 0 everywhere. |
| Duplicates that would block the new unique keys (medals, dish ingredients, dish names, emails, active sessions) | 0 everywhere. |
| Merge check: `USERDETAILS` vs `PLAYERS` | 1 to 1. No orphans on either side, and no unconfirmed rows. |
| Data in columns being dropped or retyped (`PAUSED_TOTAL_MS`, `QTY`, `STEP_IDX`, `SESSION_STATUS`) | None. |
| Self-unlocks, backwards festival dates, tier values | None. |

### Migration plan (applied 2026-11-18)

**Applied and verified on 2026-11-18.** The first attempt failed on `PAUSED_TOTAL_MS`, because Postgres has no cast from `timestamptz` to `bigint`. That run rolled back and changed nothing. After adding `USING 0` (the column held no data), the second run applied all 121 operations. Checks afterwards:
- `prisma db verify --strict` passes, with the marker at `5fcd9cf`.
- `USERDETAILS` is gone.
- The one player has a lowercase email, `EMAIL_VERIFIED` set and `LAST_LOGIN` copied over.
- The existing dish has the slug `mohinga`.
- All 12 tables have RLS on and 0 policies.

| Package | From → to | What it does |
|---|---|---|
| `20261118T1456_baseline` | ∅ → `f3cd108` | Describes the database as it is today. **Skipped**, because the live marker is already `f3cd108`. |
| `20261118T1501_game_schema` | `f3cd108` → `b328a97` | Every approved change and the gameplay tables. It also fills in `DISHES.SLUG` from `NAME` and copies `EMAIL`, `EMAIL_VERIFIED` and `LAST_LOGIN` from `USERDETAILS` into `PLAYERS`. |
| `20261118T1502_drop_userdetails` | `b328a97` → `5fcd9cf` | `DROP TABLE "USERDETAILS"`. |

`prisma db migrate` applies both pending packages in **one transaction**: if anything fails, the whole run rolls back and the marker doesn't move. Prisma creates an index on each foreign key automatically; that's turned off (`index: false`) wherever a unique key or primary key already starts with the same column, so no index is duplicated.

**Conclusion:** every approved change can be applied without cleaning up data first. The one existing `DISHES` row needs its `SLUG` filled in, and the one user's details move into `PLAYERS`.
