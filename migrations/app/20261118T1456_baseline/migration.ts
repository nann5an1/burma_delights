#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/f3cd108dd245571eb7a41413f2547b7f7a071d9df836eaf6751180a5a2004650/contract';
import endContract from '../../snapshots/f3cd108dd245571eb7a41413f2547b7f7a071d9df836eaf6751180a5a2004650/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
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
      this.createSchema({ schema: 'extensions' }),
      this.createSchema({ schema: 'public' }),
      this.createSchema({ schema: 'vault' }),
      this.createExtension({ schema: 'extensions', extension: 'pg_stat_statements' }),
      this.createExtension({ schema: 'extensions', extension: 'pgcrypto' }),
      this.createExtension({ schema: 'vault', extension: 'supabase_vault' }),
      this.createExtension({ schema: 'extensions', extension: 'uuid-ossp' }),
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
          col('DISH_ID', 'int8', { codecRef: { codecId: 'pg/int8@1' } }),
          col('PAUSED_AT', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('PAUSED_TOTAL_MS', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('PLAYER_ID', 'int8', { codecRef: { codecId: 'pg/int8@1' } }),
          col('SERVED_AT', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('SESSION_STATUS', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('STARTED_AT', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('STEP_IDX', 'int8', { codecRef: { codecId: 'pg/int8@1' } }),
          col('TIMER_STARTED_AT', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('UPDATED_AT', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
        ],
        constraints: [primaryKey(['COOKING_SESSIONS_ID'], { name: 'COOKING_SESSIONS_pkey' })],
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
          col('DISHES_ID', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('FESTIVAL_FROM', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('FESTIVAL_TO', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('NAME', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('UNLOCK_AFTER_DISH_ID', 'int8', { codecRef: { codecId: 'pg/int8@1' } }),
        ],
        constraints: [primaryKey(['DISHES_ID'], { name: 'DISHES_pkey' })],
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
          col('DISH_ID', 'int8', { codecRef: { codecId: 'pg/int8@1' } }),
          col('DISH_INGREDIENTS_ID', 'BIGSERIAL', {
            notNull: true,
            codecRef: { codecId: 'pg/int8@1' },
          }),
          col('INGREDIENT_ID', 'int8', { codecRef: { codecId: 'pg/int8@1' } }),
          col('QTY', 'int8', { codecRef: { codecId: 'pg/int8@1' } }),
        ],
        constraints: [primaryKey(['DISH_INGREDIENTS_ID'], { name: 'DISH_INGREDIENTS_pkey' })],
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
          col('NAME', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('NOT_NEEDED_HINT', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['INGREDIENTS_ID'], { name: 'INGREDIENTS_pkey' })],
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
          col('DISH_ID', 'int8', { codecRef: { codecId: 'pg/int8@1' } }),
          col('EARNED_AT', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('MEDALS_ID', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('PLAYER_ID', 'int8', { codecRef: { codecId: 'pg/int8@1' } }),
          col('SCORE', 'int8', { codecRef: { codecId: 'pg/int8@1' } }),
          col('TIER_RANK', 'int8', { codecRef: { codecId: 'pg/int8@1' } }),
        ],
        constraints: [primaryKey(['MEDALS_ID'], { name: 'MEDALS_pkey' })],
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
          col('NAME', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('PLAYERS_ID', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('USER_SUB', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['PLAYERS_ID'], { name: 'PLAYERS_pkey' })],
      }),
      this.createTable({
        schema: 'public',
        table: 'USERDETAILS',
        columns: [
          col('CREATED_AT', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('EMAIL', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('LAST_LOGIN', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('STATUS', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('SUB', 'character varying', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1' },
          }),
        ],
        constraints: [primaryKey(['SUB'], { name: 'USERDETAILS_pkey' })],
      }),
      this.addUnique({
        schema: 'public',
        table: 'PLAYERS',
        constraint: 'PLAYERS_USER_SUB_key',
        columns: ['USER_SUB'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'COOKING_SESSIONS',
        foreignKey: {
          name: 'COOKING_SESSIONS_DISH_ID_fkey',
          columns: ['DISH_ID'],
          references: { schema: 'public', table: 'DISHES', columns: ['DISHES_ID'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'COOKING_SESSIONS',
        foreignKey: {
          name: 'COOKING_SESSIONS_PLAYER_ID_fkey',
          columns: ['PLAYER_ID'],
          references: { schema: 'public', table: 'PLAYERS', columns: ['PLAYERS_ID'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'DISHES',
        foreignKey: {
          name: 'DISHES_UNLOCK_AFTER_DISH_ID_fkey',
          columns: ['UNLOCK_AFTER_DISH_ID'],
          references: { schema: 'public', table: 'DISHES', columns: ['DISHES_ID'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'DISH_INGREDIENTS',
        foreignKey: {
          name: 'DISH_INGREDIENTS_DISH_ID_fkey',
          columns: ['DISH_ID'],
          references: { schema: 'public', table: 'DISHES', columns: ['DISHES_ID'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'DISH_INGREDIENTS',
        foreignKey: {
          name: 'DISH_INGREDIENTS_INGREDIENT_ID_fkey',
          columns: ['INGREDIENT_ID'],
          references: { schema: 'public', table: 'INGREDIENTS', columns: ['INGREDIENTS_ID'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'MEDALS',
        foreignKey: {
          name: 'MEDALS_DISH_ID_fkey',
          columns: ['DISH_ID'],
          references: { schema: 'public', table: 'DISHES', columns: ['DISHES_ID'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'MEDALS',
        foreignKey: {
          name: 'MEDALS_PLAYER_ID_fkey',
          columns: ['PLAYER_ID'],
          references: { schema: 'public', table: 'PLAYERS', columns: ['PLAYERS_ID'] },
        },
      }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'COOKING_SESSIONS' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'DISHES' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'DISH_INGREDIENTS' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'INGREDIENTS' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'MEDALS' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'PLAYERS' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'USERDETAILS' }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
