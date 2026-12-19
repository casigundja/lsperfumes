import { PrismaClient } from "@prisma/client";
import { PrismaD1 } from "@prisma/adapter-d1";

interface CloudflareContextLike {
  env?: {
    DB?: unknown;
    lsperfumes_db?: unknown;
  };
}

const globalForPrisma = globalThis as unknown as {
  localPrisma: PrismaClient | undefined;
};

export function getCloudflareD1Binding(): unknown | null {
  const ctx = (globalThis as Record<symbol, CloudflareContextLike | undefined>)[
    Symbol.for("__cloudflare-context__")
  ];
  return ctx?.env?.DB ?? ctx?.env?.lsperfumes_db ?? null;
}

function getPrismaInstance(): PrismaClient {
  // Em Cloudflare Workers, cria cliente ligado ao binding D1 da requisição atual
  const d1 = getCloudflareD1Binding();
  if (d1) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const adapter = new PrismaD1(d1 as any);
    return new PrismaClient({ adapter });
  }

  // Em ambiente local Node.js (dev/testes), usa SQLite local (prisma/dev.db)
  if (!globalForPrisma.localPrisma) {
    globalForPrisma.localPrisma = new PrismaClient({
      log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    });
  }
  return globalForPrisma.localPrisma;
}

export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop, receiver) {
    const instance = getPrismaInstance();
    const value = Reflect.get(instance, prop, receiver);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});
