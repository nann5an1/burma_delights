#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/4de23955b1dd33f73050615f93d82adf9ff9cae217aef6f0470f8b62eb4b1479/contract';
import startContract from '../../snapshots/4de23955b1dd33f73050615f93d82adf9ff9cae217aef6f0470f8b62eb4b1479/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/62f5cfb5d77ee6d242ccc60e181ff14daa69122ece4c8d3e37ebcd62242a7127/contract';
import endContract from '../../snapshots/62f5cfb5d77ee6d242ccc60e181ff14daa69122ece4c8d3e37ebcd62242a7127/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropCheckConstraint({
        schema: 'public',
        table: 'COOKING_SESSIONS',
        constraint: 'COOKING_SESSIONS_served_has_result_816e0406',
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'COOKING_SESSIONS',
        constraint: 'COOKING_SESSIONS_served_has_result_c234eb58',
        expression: sql`("SESSION_STATUS" = 'served') = ("SERVED_AT" IS NOT NULL AND "SCORE" IS NOT NULL)`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
