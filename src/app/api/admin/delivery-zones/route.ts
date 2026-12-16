import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi, requireAdminRole } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

const zoneSchema = z.object({
  name: z.string().min(2, "Nome da zona obrigatório"),
  price: z.coerce.number().int().min(0).default(0),
  estimatedTime: z.string().min(2, "Prazo estimado obrigatório"),
  isPickup: z.boolean().default(false),
  notes: z.string().optional().nullable(),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});

export async function GET() {
  const { error } = await requireAdminApi();
  if (error) return error;

  const zones = await prisma.deliveryZone.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  return NextResponse.json({ zones });
}

export async function POST(req: Request) {
  const { session, error } = await requireAdminRole(["ADMIN", "MANAGER"]);
  if (error) return error;

  const body = await req.json();
  const parsed = zoneSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Dados inválidos." },
      { status: 400 }
    );
  }

  const zone = await prisma.deliveryZone.create({
    data: {
      name: parsed.data.name.trim(),
      price: parsed.data.price,
      estimatedTime: parsed.data.estimatedTime.trim(),
      isPickup: parsed.data.isPickup,
      notes: parsed.data.notes?.trim() || null,
      isActive: parsed.data.isActive,
      sortOrder: parsed.data.sortOrder,
    },
  });

  await recordAuditLog({
    admin: session,
    action: "DELIVERY_ZONE_CREATE",
    entity: "DeliveryZone",
    entityId: zone.id,
    details: `Zona de entrega criada: ${zone.name} (${zone.price} Kz)`,
  });

  return NextResponse.json({ zone }, { status: 201 });
}
