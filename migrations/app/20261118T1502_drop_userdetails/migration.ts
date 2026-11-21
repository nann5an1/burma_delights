#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/5fcd9cf54769a6bc14eb67fd93fa0f79cba0a88ead1507f57703bf523cf7894f/contract';
import endContract from '../../snapshots/5fcd9cf54769a6bc14eb67fd93fa0f79cba0a88ead1507f57703bf523cf7894f/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/b328a978ff6250a9efb63aa5a745e5795b622529a151f2afda90ee7949e125e7/contract';
import startContract from '../../snapshots/b328a978ff6250a9efb63aa5a745e5795b622529a151f2afda90ee7949e125e7/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [this.dropTable({ schema: 'public', table: 'USERDETAILS' })];
  }
}

MigrationCLI.run(import.meta.url, M);
