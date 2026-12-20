#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/4de23955b1dd33f73050615f93d82adf9ff9cae217aef6f0470f8b62eb4b1479/contract';
import endContract from '../../snapshots/4de23955b1dd33f73050615f93d82adf9ff9cae217aef6f0470f8b62eb4b1479/contract.json' with { type: 'json' };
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

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'COOKING_SESSIONS',
        columns: [
          col('COOKING_SESSIONS_ID', 'uuid', {
            notNull: true,
            default: fn(sql`gen_random_uuid()`),
            codecRef: { codecId: 'pg/uuid@1' },
          }),
          col('CREATED_AT', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('DISH_ID', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('PAUSED_AT', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('PAUSED_TOTAL_MS', 'int8', {
            notNull: true,
            default: lit('0'),
            codecRef: { codecId: 'pg/int8@1' },
          }),
          col('PLAYER_ID', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('SCORE', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('SERVED_AT', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('SESSION_STATUS', 'text', {
            notNull: true,
            default: lit('shopping'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('STARTED_AT', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('STEP_IDX', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('TIER_RANK', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('TIMER_STARTED_AT', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('UPDATED_AT', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('WRONG_PICKS', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
        ],
        constraints: [
          primaryKey(['COOKING_SESSIONS_ID'], { name: 'COOKING_SESSIONS_pkey' }),
          checkExpression(
            'COOKING_SESSIONS_SESSION_STATUS_check_e6faab65',
            sql`"SESSION_STATUS" IN ('shopping', 'cooking', 'serving', 'served', 'abandoned')`,
          ),
          checkExpression(
            'COOKING_SESSIONS_counters_non_negative_adcf03e0',
            sql`"STEP_IDX" >= 0 AND "WRONG_PICKS" >= 0 AND "PAUSED_TOTAL_MS" >= 0`,
          ),
          checkExpression(
            'COOKING_SESSIONS_score_range_410f857b',
            sql`"SCORE" IS NULL OR "SCORE" BETWEEN 0 AND 100`,
          ),
          checkExpression(
            'COOKING_SESSIONS_served_has_result_816e0406',
            sql`("SESSION_STATUS" = 'served') = ("SERVED_AT" IS NOT NULL AND "SCORE" IS NOT NULL AND "TIER_RANK" IS NOT NULL)`,
          ),
          checkExpression(
            'COOKING_SESSIONS_tier_range_30570cd7',
            sql`"TIER_RANK" IS NULL OR "TIER_RANK" BETWEEN 1 AND 3`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'DISHES',
        columns: [
          col('CREATED_AT', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('DESCRIPTION', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('DISHES_ID', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('FESTIVAL_FROM', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('FESTIVAL_NAME', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('FESTIVAL_TO', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('GRANDMA_LINE', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('NAME', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('SLUG', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('SORT_ORDER', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('STORY', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('UNLOCK_AFTER_DISH_ID', 'int8', { codecRef: { codecId: 'pg/int8@1' } }),
        ],
        constraints: [
          primaryKey(['DISHES_ID'], { name: 'DISHES_pkey' }),
          checkExpression(
            'DISHES_festival_window_0f5f2149',
            sql`"FESTIVAL_FROM" IS NULL OR "FESTIVAL_TO" IS NULL OR "FESTIVAL_FROM" <= "FESTIVAL_TO"`,
          ),
          checkExpression(
            'DISHES_no_self_unlock_263f26a8',
            sql`"UNLOCK_AFTER_DISH_ID" IS NULL OR "UNLOCK_AFTER_DISH_ID" <> "DISHES_ID"`,
          ),
          checkExpression('DISHES_slug_format_8522275c', sql`"SLUG" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`),
        ],
      }),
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
        table: 'DISH_INGREDIENTS',
        columns: [
          col('CREATED_AT', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('DISH_ID', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('DISH_INGREDIENTS_ID', 'BIGSERIAL', {
            notNull: true,
            codecRef: { codecId: 'pg/int8@1' },
          }),
          col('INGREDIENT_ID', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('IS_REQUIRED', 'bool', { notNull: true, codecRef: { codecId: 'pg/bool@1' } }),
          col('QTY', 'numeric(5,3)', {
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 5, scale: 3 } },
          }),
          col('WRONG_PICK_HINT', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['DISH_INGREDIENTS_ID'], { name: 'DISH_INGREDIENTS_pkey' }),
          checkExpression(
            'DISH_INGREDIENTS_lookalike_has_hint_a1f5c532',
            sql`"IS_REQUIRED" OR "WRONG_PICK_HINT" IS NOT NULL`,
          ),
          checkExpression(
            'DISH_INGREDIENTS_qty_positive_required_114f168c',
            sql`"QTY" IS NULL OR ("QTY" > 0 AND "IS_REQUIRED")`,
          ),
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
        table: 'INGREDIENTS',
        columns: [
          col('CREATED_AT', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('INGREDIENTS_ID', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('NAME', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('SLUG', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('STALL', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('SWATCH', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['INGREDIENTS_ID'], { name: 'INGREDIENTS_pkey' }),
          checkExpression(
            'INGREDIENTS_STALL_check_11316b17',
            sql`"STALL" IN ('fish', 'meat', 'produce', 'dry_goods')`,
          ),
          checkExpression(
            'INGREDIENTS_slug_format_8522275c',
            sql`"SLUG" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`,
          ),
          checkExpression(
            'INGREDIENTS_swatch_hex_ddd30376',
            sql`"SWATCH" IS NULL OR "SWATCH" ~ '^#[0-9A-Fa-f]{6}$'`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'MEDALS',
        columns: [
          col('CREATED_AT', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('DISH_ID', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('EARNED_AT', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('MEDALS_ID', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('PLAYER_ID', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('SCORE', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('SESSION_ID', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('TIER_RANK', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [
          primaryKey(['MEDALS_ID'], { name: 'MEDALS_pkey' }),
          checkExpression('MEDALS_score_range_bbc11023', sql`"SCORE" BETWEEN 0 AND 100`),
          checkExpression('MEDALS_tier_range_d9aac435', sql`"TIER_RANK" BETWEEN 1 AND 3`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'PLAYERS',
        columns: [
          col('CREATED_AT', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('EMAIL', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('EMAIL_VERIFIED', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('LAST_LOGIN', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('NAME', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('PLAYERS_ID', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('USER_SUB', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['PLAYERS_ID'], { name: 'PLAYERS_pkey' })],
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
      this.addUnique({
        schema: 'public',
        table: 'INGREDIENTS',
        constraint: 'INGREDIENTS_SLUG_key',
        columns: ['SLUG'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'MEDALS',
        constraint: 'MEDALS_PLAYER_ID_DISH_ID_key',
        columns: ['PLAYER_ID', 'DISH_ID'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'PLAYERS',
        constraint: 'PLAYERS_USER_SUB_key',
        columns: ['USER_SUB'],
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
      this.enableRowLevelSecurity({ schema: 'public', table: 'COOKING_SESSIONS' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'DISHES' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'DISH_GARNISHES' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'DISH_INGREDIENTS' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'DISH_STEPS' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'DISH_STEP_INGREDIENTS' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'INGREDIENTS' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'MEDALS' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'PLAYERS' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'SESSION_BASKET_ITEMS' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'SESSION_GARNISHES' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'SESSION_STEP_RESULTS' }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
