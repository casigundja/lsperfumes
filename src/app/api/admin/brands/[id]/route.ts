import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminRole } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

const updateSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().optional().nullable(),
  logoUrl: z.string().optional().nullable(),
  isActive: z.boolean().optional(),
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

  const brand = await prisma.brand.update({ where: { id }, data: parsed.data });

  await recordAuditLog({
    admin: session,
    action: "BRAND_UPDATE",
    entity: "Brand",
    entityId: id,
    details: `Marca atualizada: ${brand.name}`,
  });

  return NextResponse.json({ brand });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireAdminRole(["ADMIN", "MANAGER"]);
  if (error) return error;

  const { id } = await context.params;
  const count = await prisma.product.count({
    where: { brandId: id, deletedAt: null },
  });
  if (count > 0) {
    return NextResponse.json(
      { error: "Não é possível remover uma marca com produtos ativos associados." },
      { status: 400 }
    );
  }

  const deleted = await prisma.brand.delete({ where: { id } });
  await recordAuditLog({
    admin: session,
    action: "BRAND_DELETE",
    entity: "Brand",
    entityId: id,
    details: `Marca removida: ${deleted.name}`,
  });

  return NextResponse.json({ ok: true });
}
