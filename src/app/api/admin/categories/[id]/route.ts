import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminRole } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

const updateSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().optional().nullable(),
  imageUrl: z.string().optional().nullable(),
  sortOrder: z.coerce.number().int().optional(),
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

  const category = await prisma.category.update({
    where: { id },
    data: parsed.data,
  });

  await recordAuditLog({
    admin: session,
    action: "CATEGORY_UPDATE",
    entity: "Category",
    entityId: id,
    details: `Categoria atualizada: ${category.name}`,
  });

  return NextResponse.json({ category });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireAdminRole(["ADMIN", "MANAGER"]);
  if (error) return error;

  const { id } = await context.params;
  const count = await prisma.product.count({
    where: { categoryId: id, deletedAt: null },
  });
  if (count > 0) {
    return NextResponse.json(
      { error: "Não é possível remover uma categoria com produtos ativos associados." },
      { status: 400 }
    );
  }

  const deleted = await prisma.category.delete({ where: { id } });
  await recordAuditLog({
    admin: session,
    action: "CATEGORY_DELETE",
    entity: "Category",
    entityId: id,
    details: `Categoria removida: ${deleted.name}`,
  });

  return NextResponse.json({ ok: true });
}
