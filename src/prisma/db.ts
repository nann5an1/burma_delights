import 'dotenv/config';
import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { Contract } from './contract.d';
import contractJson from './contract.json' with { type: 'json' };

// The direct connection: Neon's pooled one rejects the lc_monetary setting this library sends on connect.
const url = process.env['DATABASE_URL_UNPOOLED'];
if (!url) throw new Error('Invalid environment configuration: DATABASE_URL_UNPOOLED');

export const contract = contractFromJson<Contract>(contractJson);

export const db = postgres({
  contract,
  url,
});
