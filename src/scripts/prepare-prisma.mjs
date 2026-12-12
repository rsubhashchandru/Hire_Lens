import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const postgresUrl = [
  process.env.DATABASE_URL,
  process.env.POSTGRES_URL,
  process.env.POSTGRES_PRISMA_URL,
  process.env.DATABASE_URL_POOLED,
].find(value => /^postgres(ql)?:\/\//i.test(value || '')) || '';
const isPostgres = Boolean(postgresUrl);
const env = { ...process.env, ...(postgresUrl ? { DATABASE_URL: postgresUrl } : {}) };
const prismaEntry = resolve(root, 'node_modules/prisma/build/index.js');

function runPrisma(args) {
  if (existsSync(prismaEntry)) {
    execFileSync(process.execPath, [prismaEntry, ...args], { stdio: 'inherit', env, cwd: root });
    return;
  }
  const cmd = process.platform === 'win32' ? resolve(root, 'node_modules/.bin/prisma.cmd') : resolve(root, 'node_modules/.bin/prisma');
  execFileSync(cmd, args, { stdio: 'inherit', env, cwd: root, shell: process.platform === 'win32' });
}

if (isPostgres) {
  console.log('Detected PostgreSQL URL — generating Prisma Client for prisma/schema.postgres.prisma');
  runPrisma(['generate', '--schema=prisma/schema.postgres.prisma']);
  if (process.env.VERCEL) {
    console.log('Syncing PostgreSQL schema with prisma db push...');
    runPrisma(['db', 'push', '--schema=prisma/schema.postgres.prisma', '--skip-generate']);
  }
} else {
  console.log('Using default SQLite Prisma schema (prisma/schema.prisma)');
  runPrisma(['generate']);
}
