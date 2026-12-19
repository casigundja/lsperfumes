import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi, requireAdminRole } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { parseImages, serializeImages } from "@/lib/format";

const variantInputSchema = z.object({
  id: z.string().optional(),
  volume: z.string().min(1),
  sku: z.string().min(2),
  price: z.coerce.number().int().min(1),
  promoPrice: z.coerce.number().int().min(1).optional().nullable(),
  stock: z.coerce.number().int().min(0).default(0),
});

const updateProductSchema = z.object({
  name: z.string().min(2).optional(),
  sku: z.string().min(2).optional(),
  description: z.string().min(5).optional(),
  olfactoryNotes: z.string().optional().nullable(),
  volume: z.string().min(1).optional(),
  concentration: z.string().optional().nullable(),
  price: z.coerce.number().int().min(1).optional(),
  promoPrice: z.coerce.number().int().min(1).optional().nullable(),
  minStock: z.coerce.number().int().min(0).optional(),
  images: z.array(z.string().min(1)).optional(),
  featured: z.boolean().optional(),
  isNew: z.boolean().optional(),
  isBestseller: z.boolean().optional(),
  isActive: z.boolean().optional(),
  categoryId: z.string().min(1).optional(),
  brandId: z.string().min(1).optional(),
  variants: z.array(variantInputSchema).optional(),
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdminApi();
  if (error) return error;

  const { id } = await context.params;
  const product = await prisma.product.findFirst({
    where: { id, deletedAt: null },
    include: { category: true, brand: true },
  });

  if (!product) {
    return NextResponse.json({ error: "Produto não encontrado." }, { status: 404 });
  }

  return NextResponse.json({
    product: { ...product, images: parseImages(product.images) },
  });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireAdminRole(["ADMIN", "MANAGER"]);
  if (error) return error;

  const { id } = await context.params;
  try {
    const body = await req.json();
    const parsed = updateProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dados inválidos." },
        { status: 400 }
      );
    }

    const existing = await prisma.product.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      return NextResponse.json(
        { error: "Produto não encontrado." },
        { status: 404 }
      );
    }

    const data = parsed.data;
    const effectivePrice = data.price ?? existing.price;
    if (data.promoPrice && data.promoPrice >= effectivePrice) {
      return NextResponse.json(
        { error: "O preço promocional deve ser inferior ao preço normal." },
        { status: 400 }
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (data.variants !== undefined) {
        await tx.productVariant.deleteMany({ where: { productId: id } });
        if (data.variants.length > 0) {
          await tx.productVariant.createMany({
            data: data.variants.map((v) => ({
              productId: id,
              volume: v.volume.trim(),
              sku: v.sku.trim().toUpperCase(),
              price: v.price,
              promoPrice: v.promoPrice || null,
              stock: v.stock,
            })),
          });
        }
      }

      return tx.product.update({
        where: { id },
        data: {
          ...(data.name !== undefined ? { name: data.name.trim() } : {}),
          ...(data.sku !== undefined ? { sku: data.sku.trim().toUpperCase() } : {}),
          ...(data.description !== undefined ? { description: data.description.trim() } : {}),
          ...(data.olfactoryNotes !== undefined
            ? { olfactoryNotes: data.olfactoryNotes?.trim() || null }
            : {}),
          ...(data.volume !== undefined ? { volume: data.volume.trim() } : {}),
          ...(data.concentration !== undefined
            ? { concentration: data.concentration?.trim() || null }
            : {}),
          ...(data.price !== undefined ? { price: data.price } : {}),
          ...(data.promoPrice !== undefined ? { promoPrice: data.promoPrice } : {}),
          ...(data.minStock !== undefined ? { minStock: data.minStock } : {}),
          ...(data.images !== undefined
            ? { images: serializeImages(data.images) }
            : {}),
          ...(data.featured !== undefined ? { featured: data.featured } : {}),
          ...(data.isNew !== undefined ? { isNew: data.isNew } : {}),
          ...(data.isBestseller !== undefined ? { isBestseller: data.isBestseller } : {}),
          ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
          ...(data.categoryId !== undefined ? { categoryId: data.categoryId } : {}),
          ...(data.brandId !== undefined ? { brandId: data.brandId } : {}),
        },
        include: { category: true, brand: true, variants: true },
      });
    });

    await recordAuditLog({
      admin: session,
      action: "PRODUCT_UPDATE",
      entity: "Product",
      entityId: updated.id,
      details: `Produto atualizado: ${updated.name} (${updated.sku})`,
    });

    return NextResponse.json({ product: updated });
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (code === "P2002") {
      return NextResponse.json(
        { error: "SKU já utilizado por outro produto." },
        { status: 409 }
      );
    }
    console.error("Erro ao atualizar produto:", err);
    return NextResponse.json({ error: "Erro ao atualizar produto." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireAdminRole(["ADMIN", "MANAGER"]);
  if (error) return error;

  const { id } = await context.params;
  const existing = await prisma.product.findFirst({
    where: { id, deletedAt: null },
  });
  if (!existing) {
    return NextResponse.json({ error: "Produto não encontrado." }, { status: 404 });
  }

  // Exclusão lógica para preservar histórico de vendas e movimentações
  await prisma.product.update({
    where: { id },
    data: {
      deletedAt: new Date(),
      isActive: false,
      featured: false,
    },
  });

  await recordAuditLog({
    admin: session,
    action: "PRODUCT_SOFT_DELETE",
    entity: "Product",
    entityId: id,
    details: `Produto arquivado (exclusão lógica): ${existing.name} (${existing.sku})`,
  });

  return NextResponse.json({ ok: true });
}
