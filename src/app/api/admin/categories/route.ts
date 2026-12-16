import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi, requireAdminRole } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { slugify } from "@/lib/format";

const categorySchema = z.object({
  name: z.string().min(2, "Nome obrigatório"),
  description: z.string().optional().nullable(),
  imageUrl: z.string().optional().nullable(),
  sortOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
});

export async function GET() {
  const { error } = await requireAdminApi();
  if (error) return error;

  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      _count: { select: { products: { where: { deletedAt: null } } } },
    },
  });

  return NextResponse.json({ categories });
}

export async function POST(req: Request) {
  const { session, error } = await requireAdminRole(["ADMIN", "MANAGER"]);
  if (error) return error;

  const body = await req.json();
  const parsed = categorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Dados inválidos." },
      { status: 400 }
    );
  }

  try {
    const slug = slugify(parsed.data.name);
    const category = await prisma.category.create({
      data: {
        name: parsed.data.name.trim(),
        slug,
        description: parsed.data.description?.trim() || null,
        imageUrl: parsed.data.imageUrl?.trim() || null,
        sortOrder: parsed.data.sortOrder,
        isActive: parsed.data.isActive,
      },
    });

    await recordAuditLog({
      admin: session,
      action: "CATEGORY_CREATE",
      entity: "Category",
      entityId: category.id,
      details: `Categoria criada: ${category.name}`,
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch (err: unknown) {
    if ((err as { code?: string })?.code === "P2002") {
      return NextResponse.json({ error: "Categoria já existe." }, { status: 409 });
    }
    return NextResponse.json({ error: "Erro ao criar categoria." }, { status: 500 });
  }
}
