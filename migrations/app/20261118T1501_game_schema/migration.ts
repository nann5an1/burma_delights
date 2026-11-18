#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/b328a978ff6250a9efb63aa5a745e5795b622529a151f2afda90ee7949e125e7/contract';
import endContract from '../../snapshots/b328a978ff6250a9efb63aa5a745e5795b622529a151f2afda90ee7949e125e7/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/f3cd108dd245571eb7a41413f2547b7f7a071d9df836eaf6751180a5a2004650/contract';
import startContract from '../../snapshots/f3cd108dd245571eb7a41413f2547b7f7a071d9df836eaf6751180a5a2004650/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';
import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';

// Builds typed query plans against the END contract; connects lazily, so no connection is opened here.
const client = postgres({ contract: contractFromJson<End>(endContract) });
const { sql: db, contract } = client;

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropConstraint({
        schema: 'public',
        table: 'COOKING_SESSIONS',
        constraint: 'COOKING_SESSIONS_DISH_ID_fkey',
        kind: 'foreignKey',
      }),
      this.dropConstraint({
        schema: 'public',
        table: 'COOKING_SESSIONS',
        constraint: 'COOKING_SESSIONS_PLAYER_ID_fkey',
        kind: 'foreignKey',
      }),
      this.dropConstraint({
        schema: 'public',
        table: 'DISHES',
        constraint: 'DISHES_UNLOCK_AFTER_DISH_ID_fkey',
        kind: 'foreignKey',
      }),
      this.dropConstraint({
        schema: 'public',
        table: 'DISH_INGREDIENTS',
        constraint: 'DISH_INGREDIENTS_DISH_ID_fkey',
        kind: 'foreignKey',
      }),
      this.dropConstraint({
        schema: 'public',
        table: 'DISH_INGREDIENTS',
        constraint: 'DISH_INGREDIENTS_INGREDIENT_ID_fkey',
        kind: 'foreignKey',
      }),
      this.dropConstraint({
        schema: 'public',
        table: 'MEDALS',
        constraint: 'MEDALS_DISH_ID_fkey',
        kind: 'foreignKey',
      }),
      this.dropConstraint({
        schema: 'public',
        table: 'MEDALS',
        constraint: 'MEDALS_PLAYER_ID_fkey',
        kind: 'foreignKey',
      }),
      this.dropColumn({ schema: 'public', table: 'DISH_INGREDIENTS', column: 'QTY' }),
      this.dropColumn({ schema: 'public', table: 'INGREDIENTS', column: 'NOT_NEEDED_HINT' }),
      this.createTable({
        schema: 'public',
        table: 'DISH_GARNISHES',
        columns: [
          col('CREATED_AT', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('DISH_GARNISHES_ID', 'BIGSERIAL', {
            notNull: true,
            codecRef: { codecId: 'pg/int8@1' },
          }),
          col('DISH_ID', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('IS_CLASSIC', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('NAME', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('POSITION', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [
          primaryKey(['DISH_GARNISHES_ID'], { name: 'DISH_GARNISHES_pkey' }),
          checkExpression('DISH_GARNISHES_position_positive_77df9ff4', sql`"POSITION" >= 1`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'DISH_STEPS',
        columns: [
          col('ACTION', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('CREATED_AT', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('DISH_ID', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('DISH_STEPS_ID', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('DURATION_SECONDS', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('POSITION', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('TIP', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('TITLE', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('TOOL', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['DISH_STEPS_ID'], { name: 'DISH_STEPS_pkey' }),
          checkExpression(
            'DISH_STEPS_ACTION_check_b93e9359',
            sql`"ACTION" IN ('chop', 'pound', 'toast', 'fry', 'boil', 'simmer', 'stir', 'add', 'mix')`,
          ),
          checkExpression(
            'DISH_STEPS_TOOL_check_76345094',
            sql`"TOOL" IN ('board', 'mortar', 'pot', 'pan', 'bowl')`,
          ),
          checkExpression(
            'DISH_STEPS_duration_positive_011c7e36',
            sql`"DURATION_SECONDS" IS NULL OR "DURATION_SECONDS" > 0`,
          ),
          checkExpression('DISH_STEPS_position_positive_77df9ff4', sql`"POSITION" >= 1`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'DISH_STEP_INGREDIENTS',
        columns: [
          col('INGREDIENT_ID', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('STEP_ID', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
        ],
        constraints: [
          primaryKey(['STEP_ID', 'INGREDIENT_ID'], { name: 'DISH_STEP_INGREDIENTS_pkey' }),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'SESSION_BASKET_ITEMS',
        columns: [
          col('ADDED_AT', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('INGREDIENT_ID', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('SESSION_ID', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [
          primaryKey(['SESSION_ID', 'INGREDIENT_ID'], { name: 'SESSION_BASKET_ITEMS_pkey' }),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'SESSION_GARNISHES',
        columns: [
          col('GARNISH_ID', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('SESSION_ID', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['SESSION_ID', 'GARNISH_ID'], { name: 'SESSION_GARNISHES_pkey' })],
      }),
      this.createTable({
        schema: 'public',
        table: 'SESSION_STEP_RESULTS',
        columns: [
          col('COMPLETED_AT', 'timestamptz(6)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('MISTAKES', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('ON_TIME', 'bool', { notNull: true, codecRef: { codecId: 'pg/bool@1' } }),
          col('SESSION_ID', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('STARTED_AT', 'timestamptz(6)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('STEP_ID', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
        ],
        constraints: [
          primaryKey(['SESSION_ID', 'STEP_ID'], { name: 'SESSION_STEP_RESULTS_pkey' }),
          checkExpression(
            'SESSION_STEP_RESULTS_sane_00bcca2a',
            sql`"COMPLETED_AT" >= "STARTED_AT" AND "MISTAKES" >= 0`,
          ),
        ],
      }),
      this.addColumn({
        schema: 'public',
        table: 'COOKING_SESSIONS',
        column: col('SCORE', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'COOKING_SESSIONS',
        column: col('TIER_RANK', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'COOKING_SESSIONS',
        column: col('WRONG_PICKS', 'int4', {
          notNull: true,
          default: lit(0),
          codecRef: { codecId: 'pg/int4@1' },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'DISHES',
        column: col('DESCRIPTION', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'DISHES',
        column: col('FESTIVAL_NAME', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'DISHES',
        column: col('GRANDMA_LINE', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'DISHES',
        column: col('SORT_ORDER', 'int4', {
          notNull: true,
          default: lit(0),
          codecRef: { codecId: 'pg/int4@1' },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'DISHES',
        column: col('STORY', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'DISH_INGREDIENTS',
        column: col('IS_REQUIRED', 'bool', { notNull: true, codecRef: { codecId: 'pg/bool@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'DISH_INGREDIENTS',
        column: col('WRONG_PICK_HINT', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'INGREDIENTS',
        column: col('SLUG', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'INGREDIENTS',
        column: col('STALL', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'INGREDIENTS',
        column: col('SWATCH', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'MEDALS',
        column: col('SESSION_ID', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'PLAYERS',
        column: col('EMAIL_VERIFIED', 'bool', {
          notNull: true,
          default: lit(false),
          codecRef: { codecId: 'pg/bool@1' },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'PLAYERS',
        column: col('LAST_LOGIN', 'timestamptz(6)', {
          codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'DISHES',
        column: col('SLUG', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      // Existing dishes get a URL slug from their name ("Mohinga" -> "mohinga");
      // a name with no a-z/0-9 characters falls back to "dish-<id>".
      this.dataTransform(contract, 'backfill-DISHES-SLUG', {
        backfillsColumn: { schema: 'public', table: 'DISHES', column: 'SLUG' },
        check: () => db.public.DISHES.select('DISHES_ID').where((f, fns) => fns.eq(f.SLUG, null)).limit(1),
        run: () =>
          client.raw.sql`
            UPDATE "public"."DISHES"
               SET "SLUG" = COALESCE(
                     NULLIF(trim(both '-' from lower(regexp_replace("NAME", '[^a-zA-Z0-9]+', '-', 'g'))), ''),
                     'dish-' || "DISHES_ID"::text)
             WHERE "SLUG" IS NULL`
            .affectedCount()
            .build(),
      }),
      this.setNotNull({ schema: 'public', table: 'DISHES', column: 'SLUG' }),
      this.addColumn({
        schema: 'public',
        table: 'PLAYERS',
        column: col('EMAIL', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      // M1 merge: copy email, verified flag and last login from USERDETAILS (same Cognito sub).
      // A player with no USERDETAILS row keeps EMAIL NULL, so SET NOT NULL below fails and the whole
      // run rolls back (pre-check on 2026-11-18: 1 player, 1 matching USERDETAILS row with an email).
      this.dataTransform(contract, 'backfill-PLAYERS-EMAIL', {
        backfillsColumn: { schema: 'public', table: 'PLAYERS', column: 'EMAIL' },
        check: () => db.public.PLAYERS.select('PLAYERS_ID').where((f, fns) => fns.eq(f.EMAIL, null)).limit(1),
        run: () =>
          client.raw.sql`
            UPDATE "public"."PLAYERS" AS p
               SET "EMAIL"          = lower(trim(u."EMAIL")),
                   "EMAIL_VERIFIED" = u."STATUS",
                   "LAST_LOGIN"     = u."LAST_LOGIN"
              FROM "public"."USERDETAILS" AS u
             WHERE u."SUB" = p."USER_SUB"
               AND p."EMAIL" IS NULL`
            .affectedCount()
            .build(),
      }),
      this.setNotNull({ schema: 'public', table: 'PLAYERS', column: 'EMAIL' }),
      this.setNotNull({ schema: 'public', table: 'COOKING_SESSIONS', column: 'DISH_ID' }),
      this.alterColumnType({
        schema: 'public',
        table: 'COOKING_SESSIONS',
        column: 'PAUSED_TOTAL_MS',
        type: 'int8',
        // H1: the old column was a timestamp by mistake and held no data (pre-check 2026-11-18:
        // 0 non-null rows). Postgres has no timestamptz -> bigint cast; "no pause recorded" is 0 ms.
        using: sql`0`,
      }),
      this.setNotNull({ schema: 'public', table: 'COOKING_SESSIONS', column: 'PAUSED_TOTAL_MS' }),
      this.setDefault({
        schema: 'public',
        table: 'COOKING_SESSIONS',
        column: col('PAUSED_TOTAL_MS', 'int8', {
          default: lit('0'),
          codecRef: { codecId: 'pg/int8@1' },
        }),
      }),
      this.setNotNull({ schema: 'public', table: 'COOKING_SESSIONS', column: 'PLAYER_ID' }),
      this.setNotNull({ schema: 'public', table: 'COOKING_SESSIONS', column: 'SESSION_STATUS' }),
      this.setDefault({
        schema: 'public',
        table: 'COOKING_SESSIONS',
        column: col('SESSION_STATUS', 'text', {
          default: lit('shopping'),
          codecRef: { codecId: 'pg/text@1' },
        }),
      }),
      this.setNotNull({ schema: 'public', table: 'COOKING_SESSIONS', column: 'STARTED_AT' }),
      this.setDefault({
        schema: 'public',
        table: 'COOKING_SESSIONS',
        column: col('STARTED_AT', 'timestamptz(6)', {
          default: fn(sql`now()`),
          codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
        }),
      }),
      this.alterColumnType({
        schema: 'public',
        table: 'COOKING_SESSIONS',
        column: 'STEP_IDX',
        type: 'int4',
      }),
      this.setNotNull({ schema: 'public', table: 'COOKING_SESSIONS', column: 'STEP_IDX' }),
      this.setDefault({
        schema: 'public',
        table: 'COOKING_SESSIONS',
        column: col('STEP_IDX', 'int4', { default: lit(0), codecRef: { codecId: 'pg/int4@1' } }),
      }),
      this.setNotNull({ schema: 'public', table: 'COOKING_SESSIONS', column: 'UPDATED_AT' }),
      this.setDefault({
        schema: 'public',
        table: 'COOKING_SESSIONS',
        column: col('UPDATED_AT', 'timestamptz(6)', {
          default: fn(sql`now()`),
          codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
        }),
      }),
      this.setNotNull({ schema: 'public', table: 'DISHES', column: 'NAME' }),
      this.setNotNull({ schema: 'public', table: 'DISH_INGREDIENTS', column: 'DISH_ID' }),
      this.setNotNull({ schema: 'public', table: 'DISH_INGREDIENTS', column: 'INGREDIENT_ID' }),
      this.setNotNull({ schema: 'public', table: 'INGREDIENTS', column: 'NAME' }),
      this.setNotNull({ schema: 'public', table: 'MEDALS', column: 'DISH_ID' }),
      this.setNotNull({ schema: 'public', table: 'MEDALS', column: 'EARNED_AT' }),
      this.setDefault({
        schema: 'public',
        table: 'MEDALS',
        column: col('EARNED_AT', 'timestamptz(6)', {
          default: fn(sql`now()`),
          codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
        }),
      }),
      this.setNotNull({ schema: 'public', table: 'MEDALS', column: 'PLAYER_ID' }),
      this.alterColumnType({ schema: 'public', table: 'MEDALS', column: 'SCORE', type: 'int4' }),
      this.setNotNull({ schema: 'public', table: 'MEDALS', column: 'SCORE' }),
      this.alterColumnType({
        schema: 'public',
        table: 'MEDALS',
        column: 'TIER_RANK',
        type: 'int4',
      }),
      this.setNotNull({ schema: 'public', table: 'MEDALS', column: 'TIER_RANK' }),
      this.setNotNull({ schema: 'public', table: 'PLAYERS', column: 'USER_SUB' }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'COOKING_SESSIONS',
        constraint: 'COOKING_SESSIONS_SESSION_STATUS_check_e6faab65',
        expression: sql`"SESSION_STATUS" IN ('shopping', 'cooking', 'serving', 'served', 'abandoned')`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'COOKING_SESSIONS',
        constraint: 'COOKING_SESSIONS_counters_non_negative_adcf03e0',
        expression: sql`"STEP_IDX" >= 0 AND "WRONG_PICKS" >= 0 AND "PAUSED_TOTAL_MS" >= 0`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'COOKING_SESSIONS',
        constraint: 'COOKING_SESSIONS_score_range_410f857b',
        expression: sql`"SCORE" IS NULL OR "SCORE" BETWEEN 0 AND 100`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'COOKING_SESSIONS',
        constraint: 'COOKING_SESSIONS_served_has_result_816e0406',
        expression: sql`("SESSION_STATUS" = 'served') = ("SERVED_AT" IS NOT NULL AND "SCORE" IS NOT NULL AND "TIER_RANK" IS NOT NULL)`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'COOKING_SESSIONS',
        constraint: 'COOKING_SESSIONS_tier_range_30570cd7',
        expression: sql`"TIER_RANK" IS NULL OR "TIER_RANK" BETWEEN 1 AND 3`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'DISHES',
        constraint: 'DISHES_festival_window_0f5f2149',
        expression: sql`"FESTIVAL_FROM" IS NULL OR "FESTIVAL_TO" IS NULL OR "FESTIVAL_FROM" <= "FESTIVAL_TO"`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'DISHES',
        constraint: 'DISHES_no_self_unlock_263f26a8',
        expression: sql`"UNLOCK_AFTER_DISH_ID" IS NULL OR "UNLOCK_AFTER_DISH_ID" <> "DISHES_ID"`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'DISHES',
        constraint: 'DISHES_slug_format_8522275c',
        expression: sql`"SLUG" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`,
      }),
      this.addUnique({
        schema: 'public',
        table: 'DISHES',
        constraint: 'DISHES_SLUG_key',
        columns: ['SLUG'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'DISH_GARNISHES',
        constraint: 'DISH_GARNISHES_DISH_ID_NAME_key',
        columns: ['DISH_ID', 'NAME'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'DISH_GARNISHES',
        constraint: 'DISH_GARNISHES_DISH_ID_POSITION_key',
        columns: ['DISH_ID', 'POSITION'],
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'DISH_INGREDIENTS',
        constraint: 'DISH_INGREDIENTS_lookalike_has_hint_a1f5c532',
        expression: sql`"IS_REQUIRED" OR "WRONG_PICK_HINT" IS NOT NULL`,
      }),
      this.addUnique({
        schema: 'public',
        table: 'DISH_INGREDIENTS',
        constraint: 'DISH_INGREDIENTS_DISH_ID_INGREDIENT_ID_key',
        columns: ['DISH_ID', 'INGREDIENT_ID'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'DISH_STEPS',
        constraint: 'DISH_STEPS_DISH_ID_POSITION_key',
        columns: ['DISH_ID', 'POSITION'],
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'INGREDIENTS',
        constraint: 'INGREDIENTS_STALL_check_11316b17',
        expression: sql`"STALL" IN ('fish', 'meat', 'produce', 'dry_goods')`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'INGREDIENTS',
        constraint: 'INGREDIENTS_slug_format_8522275c',
        expression: sql`"SLUG" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'INGREDIENTS',
        constraint: 'INGREDIENTS_swatch_hex_ddd30376',
        expression: sql`"SWATCH" IS NULL OR "SWATCH" ~ '^#[0-9A-Fa-f]{6}$'`,
      }),
      this.addUnique({
        schema: 'public',
        table: 'INGREDIENTS',
        constraint: 'INGREDIENTS_SLUG_key',
        columns: ['SLUG'],
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'MEDALS',
        constraint: 'MEDALS_score_range_bbc11023',
        expression: sql`"SCORE" BETWEEN 0 AND 100`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'MEDALS',
        constraint: 'MEDALS_tier_range_d9aac435',
        expression: sql`"TIER_RANK" BETWEEN 1 AND 3`,
      }),
      this.addUnique({
        schema: 'public',
        table: 'MEDALS',
        constraint: 'MEDALS_PLAYER_ID_DISH_ID_key',
        columns: ['PLAYER_ID', 'DISH_ID'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'COOKING_SESSIONS',
        index: 'COOKING_SESSIONS_DISH_ID_idx_81337318',
        columns: ['DISH_ID'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'COOKING_SESSIONS',
        index: 'COOKING_SESSIONS_PLAYER_ID_idx_38dbe959',
        columns: ['PLAYER_ID'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'COOKING_SESSIONS',
        index: 'COOKING_SESSIONS_one_active_per_player_3c3d89d7',
        columns: ['PLAYER_ID'],
        extras: { where: sql`"SESSION_STATUS" NOT IN ('served', 'abandoned')`, unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'DISHES',
        index: 'DISHES_UNLOCK_AFTER_DISH_ID_idx_6f099ced',
        columns: ['UNLOCK_AFTER_DISH_ID'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'DISH_INGREDIENTS',
        index: 'DISH_INGREDIENTS_INGREDIENT_ID_idx_6da9f624',
        columns: ['INGREDIENT_ID'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'DISH_STEP_INGREDIENTS',
        index: 'DISH_STEP_INGREDIENTS_INGREDIENT_ID_idx_6da9f624',
        columns: ['INGREDIENT_ID'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'MEDALS',
        index: 'MEDALS_DISH_ID_idx_81337318',
        columns: ['DISH_ID'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'MEDALS',
        index: 'MEDALS_SESSION_ID_idx_13b4c408',
        columns: ['SESSION_ID'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'SESSION_BASKET_ITEMS',
        index: 'SESSION_BASKET_ITEMS_INGREDIENT_ID_idx_6da9f624',
        columns: ['INGREDIENT_ID'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'SESSION_GARNISHES',
        index: 'SESSION_GARNISHES_GARNISH_ID_idx_72da2bde',
        columns: ['GARNISH_ID'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'SESSION_STEP_RESULTS',
        index: 'SESSION_STEP_RESULTS_STEP_ID_idx_3eeae04f',
        columns: ['STEP_ID'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'COOKING_SESSIONS',
        foreignKey: {
          name: 'COOKING_SESSIONS_DISH_ID_fkey',
          columns: ['DISH_ID'],
          references: { schema: 'public', table: 'DISHES', columns: ['DISHES_ID'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'COOKING_SESSIONS',
        foreignKey: {
          name: 'COOKING_SESSIONS_PLAYER_ID_fkey',
          columns: ['PLAYER_ID'],
          references: { schema: 'public', table: 'PLAYERS', columns: ['PLAYERS_ID'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'DISHES',
        foreignKey: {
          name: 'DISHES_UNLOCK_AFTER_DISH_ID_fkey',
          columns: ['UNLOCK_AFTER_DISH_ID'],
          references: { schema: 'public', table: 'DISHES', columns: ['DISHES_ID'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'DISH_GARNISHES',
        foreignKey: {
          name: 'DISH_GARNISHES_DISH_ID_fkey',
          columns: ['DISH_ID'],
          references: { schema: 'public', table: 'DISHES', columns: ['DISHES_ID'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'DISH_INGREDIENTS',
        foreignKey: {
          name: 'DISH_INGREDIENTS_DISH_ID_fkey',
          columns: ['DISH_ID'],
          references: { schema: 'public', table: 'DISHES', columns: ['DISHES_ID'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'DISH_INGREDIENTS',
        foreignKey: {
          name: 'DISH_INGREDIENTS_INGREDIENT_ID_fkey',
          columns: ['INGREDIENT_ID'],
          references: { schema: 'public', table: 'INGREDIENTS', columns: ['INGREDIENTS_ID'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'DISH_STEPS',
        foreignKey: {
          name: 'DISH_STEPS_DISH_ID_fkey',
          columns: ['DISH_ID'],
          references: { schema: 'public', table: 'DISHES', columns: ['DISHES_ID'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'DISH_STEP_INGREDIENTS',
        foreignKey: {
          name: 'DISH_STEP_INGREDIENTS_STEP_ID_fkey',
          columns: ['STEP_ID'],
          references: { schema: 'public', table: 'DISH_STEPS', columns: ['DISH_STEPS_ID'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'DISH_STEP_INGREDIENTS',
        foreignKey: {
          name: 'DISH_STEP_INGREDIENTS_INGREDIENT_ID_fkey',
          columns: ['INGREDIENT_ID'],
          references: { schema: 'public', table: 'INGREDIENTS', columns: ['INGREDIENTS_ID'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'MEDALS',
        foreignKey: {
          name: 'MEDALS_DISH_ID_fkey',
          columns: ['DISH_ID'],
          references: { schema: 'public', table: 'DISHES', columns: ['DISHES_ID'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'MEDALS',
        foreignKey: {
          name: 'MEDALS_PLAYER_ID_fkey',
          columns: ['PLAYER_ID'],
          references: { schema: 'public', table: 'PLAYERS', columns: ['PLAYERS_ID'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'MEDALS',
        foreignKey: {
          name: 'MEDALS_SESSION_ID_fkey',
          columns: ['SESSION_ID'],
          references: {
            schema: 'public',
            table: 'COOKING_SESSIONS',
            columns: ['COOKING_SESSIONS_ID'],
          },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'SESSION_BASKET_ITEMS',
        foreignKey: {
          name: 'SESSION_BASKET_ITEMS_SESSION_ID_fkey',
          columns: ['SESSION_ID'],
          references: {
            schema: 'public',
            table: 'COOKING_SESSIONS',
            columns: ['COOKING_SESSIONS_ID'],
          },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'SESSION_BASKET_ITEMS',
        foreignKey: {
          name: 'SESSION_BASKET_ITEMS_INGREDIENT_ID_fkey',
          columns: ['INGREDIENT_ID'],
          references: { schema: 'public', table: 'INGREDIENTS', columns: ['INGREDIENTS_ID'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'SESSION_GARNISHES',
        foreignKey: {
          name: 'SESSION_GARNISHES_SESSION_ID_fkey',
          columns: ['SESSION_ID'],
          references: {
            schema: 'public',
            table: 'COOKING_SESSIONS',
            columns: ['COOKING_SESSIONS_ID'],
          },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'SESSION_GARNISHES',
        foreignKey: {
          name: 'SESSION_GARNISHES_GARNISH_ID_fkey',
          columns: ['GARNISH_ID'],
          references: { schema: 'public', table: 'DISH_GARNISHES', columns: ['DISH_GARNISHES_ID'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'SESSION_STEP_RESULTS',
        foreignKey: {
          name: 'SESSION_STEP_RESULTS_SESSION_ID_fkey',
          columns: ['SESSION_ID'],
          references: {
            schema: 'public',
            table: 'COOKING_SESSIONS',
            columns: ['COOKING_SESSIONS_ID'],
          },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'SESSION_STEP_RESULTS',
        foreignKey: {
          name: 'SESSION_STEP_RESULTS_STEP_ID_fkey',
          columns: ['STEP_ID'],
          references: { schema: 'public', table: 'DISH_STEPS', columns: ['DISH_STEPS_ID'] },
          onDelete: 'restrict',
        },
      }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'DISH_GARNISHES' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'DISH_STEPS' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'DISH_STEP_INGREDIENTS' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'SESSION_BASKET_ITEMS' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'SESSION_GARNISHES' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'SESSION_STEP_RESULTS' }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
