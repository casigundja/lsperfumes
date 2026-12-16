import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminRole } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

const updateSchema = z.object({
  name: z.string().min(2).optional(),
  price: z.coerce.number().int().min(0).optional(),
  estimatedTime: z.string().min(2).optional(),
  isPickup: z.boolean().optional(),
  notes: z.string().optional().nullable(),
  isActive: z.boolean().optional(),
  sortOrder: z.coerce.number().int().optional(),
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

  const zone = await prisma.deliveryZone.update({ where: { id }, data: parsed.data });
  await recordAuditLog({
    admin: session,
    action: "DELIVERY_ZONE_UPDATE",
    entity: "DeliveryZone",
    entityId: id,
    details: `Zona de entrega atualizada: ${zone.name}`,
  });

  return NextResponse.json({ zone });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireAdminRole(["ADMIN", "MANAGER"]);
  if (error) return error;

  const { id } = await context.params;
  const deleted = await prisma.deliveryZone.delete({ where: { id } });
  await recordAuditLog({
    admin: session,
    action: "DELIVERY_ZONE_DELETE",
    entity: "DeliveryZone",
    entityId: id,
    details: `Zona de entrega removida: ${deleted.name}`,
  });

  return NextResponse.json({ ok: true });
}
