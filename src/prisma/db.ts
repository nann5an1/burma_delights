import 'dotenv/config';
import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { Contract } from './contract.d';
import contractJson from './contract.json' with { type: 'json' };

const url = process.env['SUPABASE_URL'];
if (!url) throw new Error('Invalid environment configuration: SUPABASE_URL');

export const contract = contractFromJson<Contract>(contractJson);

export const db = postgres({
  contract,
  url,
});
