import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis;
const databaseUrl =
  process.env.DATABASE_URL_POOLED ||
  process.env.DATABASE_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  process.env.POSTGRES_URL;
export const prisma = globalForPrisma.prisma || new PrismaClient(
  databaseUrl ? { datasources: { db: { url: databaseUrl } } } : undefined
);
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
