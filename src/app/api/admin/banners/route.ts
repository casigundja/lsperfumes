import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi, requireAdminRole } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

const bannerSchema = z.object({
  title: z.string().min(2, "Título obrigatório"),
  subtitle: z.string().optional().nullable(),
  badge: z.string().optional().nullable(),
  imageUrl: z.string().optional().nullable(),
  ctaText: z.string().min(1).default("Explorar Catálogo"),
  ctaLink: z.string().min(1).default("/catalogo"),
  sortOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
});

export async function GET() {
  const { error } = await requireAdminApi();
  if (error) return error;

  const banners = await prisma.banner.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ banners });
}

export async function POST(req: Request) {
  const { session, error } = await requireAdminRole(["ADMIN", "MANAGER"]);
  if (error) return error;

  const body = await req.json();
  const parsed = bannerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Dados inválidos." },
      { status: 400 }
    );
  }

  const banner = await prisma.banner.create({
    data: {
      title: parsed.data.title.trim(),
      subtitle: parsed.data.subtitle?.trim() || null,
      badge: parsed.data.badge?.trim() || null,
      imageUrl: parsed.data.imageUrl?.trim() || null,
      ctaText: parsed.data.ctaText.trim(),
      ctaLink: parsed.data.ctaLink.trim(),
      sortOrder: parsed.data.sortOrder,
      isActive: parsed.data.isActive,
    },
  });

  await recordAuditLog({
    admin: session,
    action: "BANNER_CREATE",
    entity: "Banner",
    entityId: banner.id,
    details: `Banner criado: ${banner.title}`,
  });

  return NextResponse.json({ banner }, { status: 201 });
}
