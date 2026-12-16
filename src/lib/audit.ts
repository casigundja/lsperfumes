import { prisma } from "@/lib/prisma";
import type { AdminSession } from "@/lib/auth";

export async function recordAuditLog(params: {
  admin?: AdminSession | null;
  adminName?: string;
  action: string;
  entity: string;
  entityId?: string | null;
  details?: string | null;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        adminUserId: params.admin?.id ?? null,
        adminName: params.admin?.name ?? params.adminName ?? "Sistema",
        action: params.action,
        entity: params.entity,
        entityId: params.entityId ?? null,
        details: params.details ?? null,
      },
    });
  } catch (err) {
    console.error("Falha ao registar AuditLog:", err);
  }
}
