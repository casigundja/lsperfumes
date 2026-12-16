import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi, requireAdminRole } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { getStoreSettings } from "@/lib/store-data";

const settingsSchema = z.object({
  storeName: z.string().min(2).optional(),
  tagline: z.string().min(2).optional(),
  whatsappNumber: z.string().min(8).optional(),
  phoneDisplay: z.string().min(8).optional(),
  email: z.string().email().optional(),
  address: z.string().min(2).optional(),
  city: z.string().min(2).optional(),
  instagramUrl: z.string().optional(),
  facebookUrl: z.string().optional(),
  workingHours: z.string().optional(),
  aboutStory: z.string().optional(),
  deliveryPolicy: z.string().optional(),
  returnPolicy: z.string().optional(),
  paymentMethodsInfo: z.string().optional(),
});

export async function GET() {
  const { error } = await requireAdminApi();
  if (error) return error;

  const settings = await getStoreSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(req: Request) {
  const { session, error } = await requireAdminRole(["ADMIN"]);
  if (error) return error;

  const body = await req.json();
  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Dados inválidos." },
      { status: 400 }
    );
  }

  const cleaned = {
    ...parsed.data,
    ...(parsed.data.whatsappNumber
      ? { whatsappNumber: parsed.data.whatsappNumber.replace(/\D/g, "") }
      : {}),
  };

  const settings = await prisma.storeSettings.upsert({
    where: { id: "default" },
    update: cleaned,
    create: { id: "default", ...cleaned },
  });

  await recordAuditLog({
    admin: session,
    action: "SETTINGS_UPDATE",
    entity: "StoreSettings",
    entityId: "default",
    details: "Configurações gerais e contactos da loja atualizados.",
  });

  return NextResponse.json({ settings });
}
