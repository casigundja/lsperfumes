import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminRole } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

const updateSchema = z.object({
  title: z.string().min(2).optional(),
  subtitle: z.string().optional().nullable(),
  badge: z.string().optional().nullable(),
  imageUrl: z.string().optional().nullable(),
  ctaText: z.string().min(1).optional(),
  ctaLink: z.string().min(1).optional(),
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

  const banner = await prisma.banner.update({ where: { id }, data: parsed.data });
  await recordAuditLog({
    admin: session,
    action: "BANNER_UPDATE",
    entity: "Banner",
    entityId: id,
    details: `Banner atualizado: ${banner.title}`,
  });

  return NextResponse.json({ banner });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireAdminRole(["ADMIN", "MANAGER"]);
  if (error) return error;

  const { id } = await context.params;
  const deleted = await prisma.banner.delete({ where: { id } });
  await recordAuditLog({
    admin: session,
    action: "BANNER_DELETE",
    entity: "Banner",
    entityId: id,
    details: `Banner removido: ${deleted.title}`,
  });

  return NextResponse.json({ ok: true });
}
