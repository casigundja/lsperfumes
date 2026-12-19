import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseImages } from "@/lib/format";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() || "";

  if (q.length < 2) {
    return NextResponse.json({ products: [], brands: [], categories: [] });
  }

  const [products, brands, categories] = await Promise.all([
    prisma.product.findMany({
      where: {
        isActive: true,
        deletedAt: null,
        OR: [
          { name: { contains: q } },
          { description: { contains: q } },
          { olfactoryNotes: { contains: q } },
          { brand: { name: { contains: q } } },
          { category: { name: { contains: q } } },
        ],
      },
      select: {
        id: true,
        name: true,
        slug: true,
        volume: true,
        price: true,
        promoPrice: true,
        stock: true,
        images: true,
        brand: { select: { name: true } },
      },
      take: 6,
      orderBy: [{ isBestseller: "desc" }, { featured: "desc" }],
    }),
    prisma.brand.findMany({
      where: { isActive: true, name: { contains: q } },
      select: { id: true, name: true, slug: true },
      take: 4,
    }),
    prisma.category.findMany({
      where: { isActive: true, name: { contains: q } },
      select: { id: true, name: true, slug: true },
      take: 4,
    }),
  ]);

  return NextResponse.json({
    products: products.map((p) => ({ ...p, images: parseImages(p.images) })),
    brands,
    categories,
  });
}
