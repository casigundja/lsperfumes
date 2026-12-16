import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminRole } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

const updateSchema = z.object({
  isActive: z.boolean().optional(),
  description: z.string().optional().nullable(),
  maxUses: z.coerce.number().int().min(1).optional().nullable(),
  expiresAt: z.string().optional().nullable(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireAdminRole(["ADMIN", "MANAGER"]);
  if (error) return error;

  const { id } = await context.params;
  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const coupon = await prisma.coupon.update({
    where: { id },
    data: {
      ...(parsed.data.isActive !== undefined
        ? { isActive: parsed.data.isActive }
        : {}),
      ...(parsed.data.description !== undefined
        ? { description: parsed.data.description }
        : {}),
      ...(parsed.data.maxUses !== undefined
        ? { maxUses: parsed.data.maxUses }
        : {}),
      ...(parsed.data.expiresAt !== undefined
        ? { expiresAt: parsed.data.expiresAt ? new Date(parsed.data.expiresAt) : null }
        : {}),
    },
  });

  await recordAuditLog({
    admin: session,
    action: "COUPON_UPDATE",
    entity: "Coupon",
    entityId: id,
    details: `Cupom atualizado: ${coupon.code}`,
  });

  return NextResponse.json({ coupon });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireAdminRole(["ADMIN", "MANAGER"]);
  if (error) return error;

  const { id } = await context.params;
  const deleted = await prisma.coupon.delete({ where: { id } });

  await recordAuditLog({
    admin: session,
    action: "COUPON_DELETE",
    entity: "Coupon",
    entityId: id,
    details: `Cupom removido: ${deleted.code}`,
  });

  return NextResponse.json({ ok: true });
}
