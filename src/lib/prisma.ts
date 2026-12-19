import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function sanitizePgConnectionString(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    // Remove parâmetros específicos do Prisma/libpq que conflitam com pg.Pool ssl config
    parsed.searchParams.delete("sslmode");
    parsed.searchParams.delete("pgbouncer");
    parsed.searchParams.delete("connection_limit");
    parsed.searchParams.delete("pool_timeout");
    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

function createPrismaClient(): PrismaClient {
  const rawUrl = process.env.DATABASE_URL;
  if (!rawUrl) {
    throw new Error(
      "Variável de ambiente DATABASE_URL não configurada no servidor."
    );
  }

  const isLocal =
    rawUrl.includes("localhost") || rawUrl.includes("127.0.0.1");

  const pool = new Pool({
    connectionString: sanitizePgConnectionString(rawUrl),
    max: process.env.NODE_ENV === "production" ? 3 : 5,
    ssl: isLocal ? false : { rejectUnauthorized: false },
  });

  const adapter = new PrismaPg(pool);

  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
