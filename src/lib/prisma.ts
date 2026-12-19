import { PrismaClient } from "@prisma/client";
import { PrismaD1 } from "@prisma/adapter-d1";
import { getCloudflareContext } from "@opennextjs/cloudflare";

const globalForPrisma = globalThis as unknown as {
  localPrisma: PrismaClient | undefined;
};

export function getCloudflareD1Binding(): unknown | null {
  try {
    const ctx = getCloudflareContext();
    const env = ctx?.env as
      | { DB?: unknown; lsperfumes_db?: unknown }
      | undefined;
    return env?.DB ?? env?.lsperfumes_db ?? null;
  } catch {
    return null;
  }
}

function getPrismaInstance(): PrismaClient {
  const d1 = getCloudflareD1Binding();
  if (d1) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const adapter = new PrismaD1(d1 as any);
    return new PrismaClient({ adapter });
  }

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
