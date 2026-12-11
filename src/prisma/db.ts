import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import sqlite from '@prisma/orm-sqlite/runtime';
import { contractFromJson } from '@prisma/orm-sqlite/static';
import type { Contract } from './contract.d.js';
import contractJson from './contract.json' with { type: 'json' };

export const contract = contractFromJson<Contract>(contractJson);

const rawDbUrl = process.env['DATABASE_URL'] || 'file:./dev.db';
const filePath = rawDbUrl.startsWith('file:') ? rawDbUrl.slice(5) : rawDbUrl;

if (filePath && filePath !== ':memory:') {
  fs.mkdirSync(path.dirname(path.resolve(filePath)), { recursive: true });
}

export const db = sqlite({
  contract,
  path: rawDbUrl,
});