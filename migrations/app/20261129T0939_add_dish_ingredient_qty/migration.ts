#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/5fcd9cf54769a6bc14eb67fd93fa0f79cba0a88ead1507f57703bf523cf7894f/contract';
import startContract from '../../snapshots/5fcd9cf54769a6bc14eb67fd93fa0f79cba0a88ead1507f57703bf523cf7894f/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/6ce321f349f23f8ab7ee34237c8e1ecbb2e63cd2b756b5d209c56ca2b212bd5e/contract';
import endContract from '../../snapshots/6ce321f349f23f8ab7ee34237c8e1ecbb2e63cd2b756b5d209c56ca2b212bd5e/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'DISH_INGREDIENTS',
        column: col('QTY', 'numeric(5,3)', {
          codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 5, scale: 3 } },
        }),
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'DISH_INGREDIENTS',
        constraint: 'DISH_INGREDIENTS_qty_positive_required_114f168c',
        expression: sql`"QTY" IS NULL OR ("QTY" > 0 AND "IS_REQUIRED")`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
