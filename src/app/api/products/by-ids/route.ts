import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseImages } from "@/lib/format";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const raw = searchParams.get("ids") || "";
  const ids = raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 30);

  if (ids.length === 0) {
    return NextResponse.json({ products: [] });
  }

  const products = await prisma.product.findMany({
    where: { id: { in: ids }, isActive: true, deletedAt: null },
    select: {
      id: true,
      name: true,
      slug: true,
      sku: true,
      volume: true,
      concentration: true,
      price: true,
      promoPrice: true,
      stock: true,
      images: true,
      brand: { select: { name: true } },
      category: { select: { name: true } },
    },
  });

  return NextResponse.json({
    products: products.map((p) => ({ ...p, images: parseImages(p.images) })),
  });
}
