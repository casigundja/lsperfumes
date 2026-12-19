import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi, requireAdminRole } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { slugify, parseImages, serializeImages } from "@/lib/format";

const variantInputSchema = z.object({
  volume: z.string().min(1),
  sku: z.string().min(2),
  price: z.coerce.number().int().min(1),
  promoPrice: z.coerce.number().int().min(1).optional().nullable(),
  stock: z.coerce.number().int().min(0).default(0),
});

const createProductSchema = z.object({
  name: z.string().min(2, "Nome obrigatório"),
  sku: z.string().min(2, "SKU obrigatório"),
  description: z.string().min(5, "Descrição obrigatória"),
  olfactoryNotes: z.string().optional().nullable(),
  volume: z.string().min(1).default("100 ml"),
  concentration: z.string().optional().nullable(),
  price: z.coerce.number().int().min(1, "Preço deve ser positivo"),
  promoPrice: z.coerce.number().int().min(1).optional().nullable(),
  stock: z.coerce.number().int().min(0).default(0),
  minStock: z.coerce.number().int().min(0).default(5),
  images: z.array(z.string().min(1)).default([]),
  featured: z.boolean().default(false),
  isNew: z.boolean().default(false),
  isBestseller: z.boolean().default(false),
  isActive: z.boolean().default(true),
  categoryId: z.string().min(1, "Categoria obrigatória"),
  brandId: z.string().min(1, "Marca obrigatória"),
  variants: z.array(variantInputSchema).optional().default([]),
});

export async function GET(req: Request) {
  const { error } = await requireAdminApi();
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  const categoryId = searchParams.get("categoryId") || undefined;
  const brandId = searchParams.get("brandId") || undefined;

  const products = await prisma.product.findMany({
    where: {
      deletedAt: null,
      ...(categoryId ? { categoryId } : {}),
      ...(brandId ? { brandId } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q } },
              { sku: { contains: q } },
              { brand: { name: { contains: q } } },
            ],
          }
        : {}),
    },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      brand: { select: { id: true, name: true, slug: true } },
      variants: { orderBy: { price: "asc" } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    products: products.map((p) => ({
      ...p,
      images: parseImages(p.images),
    })),
  });
}

export async function POST(req: Request) {
  const { session, error } = await requireAdminRole(["ADMIN", "MANAGER"]);
  if (error) return error;

  try {
    const body = await req.json();
    const parsed = createProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dados inválidos." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if (data.promoPrice && data.promoPrice >= data.price) {
      return NextResponse.json(
        { error: "O preço promocional deve ser inferior ao preço normal." },
        { status: 400 }
      );
    }

    const baseSlug = slugify(`${data.name}-${data.volume}`);
    const existingSlug = await prisma.product.findUnique({
      where: { slug: baseSlug },
    });
    const slug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const product = await prisma.$transaction(async (tx) => {
      const created = await tx.product.create({
        data: {
          name: data.name.trim(),
          slug,
          sku: data.sku.trim().toUpperCase(),
          description: data.description.trim(),
          olfactoryNotes: data.olfactoryNotes?.trim() || null,
          volume: data.volume.trim(),
          concentration: data.concentration?.trim() || "Eau de Parfum",
          price: data.price,
          promoPrice: data.promoPrice || null,
          stock: data.stock,
          minStock: data.minStock,
          images: serializeImages(data.images),
          featured: data.featured,
          isNew: data.isNew,
          isBestseller: data.isBestseller,
          isActive: data.isActive,
          categoryId: data.categoryId,
          brandId: data.brandId,
          ...(data.variants && data.variants.length > 0
            ? {
                variants: {
                  create: data.variants.map((v) => ({
                    volume: v.volume.trim(),
                    sku: v.sku.trim().toUpperCase(),
                    price: v.price,
                    promoPrice: v.promoPrice || null,
                    stock: v.stock,
                  })),
                },
              }
            : {}),
        },
        include: { category: true, brand: true, variants: true },
      });

      if (data.stock > 0) {
        await tx.stockMovement.create({
          data: {
            productId: created.id,
            type: "IN",
            quantity: data.stock,
            previousStock: 0,
            newStock: data.stock,
            reason: "Estoque inicial no cadastro do produto",
            adminUserId: session.id,
          },
        });
      }

      return created;
    });

    await recordAuditLog({
      admin: session,
      action: "PRODUCT_CREATE",
      entity: "Product",
      entityId: product.id,
      details: `Produto criado: ${product.brand.name} ${product.name} (${product.sku})`,
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (code === "P2002") {
      return NextResponse.json(
        { error: "Já existe um produto com este SKU ou slug." },
        { status: 409 }
      );
    }
    console.error("Erro ao criar produto:", err);
    return NextResponse.json(
      { error: "Erro ao cadastrar produto." },
      { status: 500 }
    );
  }
}
