import * as _prisma from '@prisma/client';

type PrismaClientType = any;

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClientType | undefined;
};

const PrismaClient = (_prisma as any).PrismaClient || (_prisma as any).default || _prisma;

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
