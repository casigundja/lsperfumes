import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi, requireAdminRole } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { slugify } from "@/lib/format";

const brandSchema = z.object({
  name: z.string().min(2, "Nome obrigatório"),
  description: z.string().optional().nullable(),
  logoUrl: z.string().optional().nullable(),
  isActive: z.boolean().default(true),
});

export async function GET() {
  const { error } = await requireAdminApi();
  if (error) return error;

  const brands = await prisma.brand.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: { select: { products: { where: { deletedAt: null } } } },
    },
  });

  return NextResponse.json({ brands });
}

export async function POST(req: Request) {
  const { session, error } = await requireAdminRole(["ADMIN", "MANAGER"]);
  if (error) return error;

  const body = await req.json();
  const parsed = brandSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Dados inválidos." },
      { status: 400 }
    );
  }

  try {
    const slug = slugify(parsed.data.name);
    const brand = await prisma.brand.create({
      data: {
        name: parsed.data.name.trim(),
        slug,
        description: parsed.data.description?.trim() || null,
        logoUrl: parsed.data.logoUrl?.trim() || null,
        isActive: parsed.data.isActive,
      },
    });

    await recordAuditLog({
      admin: session,
      action: "BRAND_CREATE",
      entity: "Brand",
      entityId: brand.id,
      details: `Marca criada: ${brand.name}`,
    });

    return NextResponse.json({ brand }, { status: 201 });
  } catch (err: unknown) {
    if ((err as { code?: string })?.code === "P2002") {
      return NextResponse.json({ error: "Marca já existe." }, { status: 409 });
    }
    return NextResponse.json({ error: "Erro ao criar marca." }, { status: 500 });
  }
}
