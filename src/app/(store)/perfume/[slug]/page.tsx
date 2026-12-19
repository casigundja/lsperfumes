import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getActiveDeliveryZones, getStoreSettings } from "@/lib/store-data";
import { ProductDetailClient } from "@/components/store/ProductDetailClient";
import { ProductCard } from "@/components/store/ProductCard";
import { parseImages } from "@/lib/format";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await prisma.product.findFirst({
    where: { slug, isActive: true, deletedAt: null },
    include: { brand: { select: { name: true } } },
  });
  if (!product) return { title: "Perfume não encontrado" };

  return {
    title: `${product.brand.name} ${product.name}`,
    description: product.description.slice(0, 155),
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;

  const [product, settings, deliveryZones] = await Promise.all([
    prisma.product.findFirst({
      where: { slug, isActive: true, deletedAt: null },
      include: {
        brand: { select: { id: true, name: true, slug: true } },
        category: { select: { id: true, name: true, slug: true } },
        variants: {
          where: { isActive: true },
          orderBy: { price: "asc" },
        },
      },
    }),
    getStoreSettings(),
    getActiveDeliveryZones(),
  ]);

  if (!product) {
    notFound();
  }

  const related = await prisma.product.findMany({
    where: {
      isActive: true,
      deletedAt: null,
      id: { not: product.id },
      OR: [{ categoryId: product.categoryId }, { brandId: product.brandId }],
    },
    include: {
      brand: { select: { name: true } },
      category: { select: { name: true } },
    },
    take: 4,
    orderBy: { featured: "desc" },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-16">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-[#6B5F4F] flex-wrap">
        <Link href="/" className="hover:text-[#0B0B0B]">
          Início
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/catalogo" className="hover:text-[#0B0B0B]">
          Catálogo
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link
          href={`/catalogo?categoria=${product.category.slug}`}
          className="hover:text-[#0B0B0B]"
        >
          {product.category.name}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#0B0B0B] font-medium">{product.name}</span>
      </nav>

      {/* Main Product */}
      <ProductDetailClient
        product={{
          id: product.id,
          name: product.name,
          sku: product.sku,
          description: product.description,
          olfactoryNotes: product.olfactoryNotes,
          volume: product.volume,
          concentration: product.concentration,
          price: product.price,
          promoPrice: product.promoPrice,
          stock: product.stock,
          minStock: product.minStock,
          images: parseImages(product.images),
          brandName: product.brand.name,
          categoryName: product.category.name,
          variants: product.variants.map((v) => ({
            id: v.id,
            volume: v.volume,
            sku: v.sku,
            price: v.price,
            promoPrice: v.promoPrice,
            stock: v.stock,
          })),
        }}
        whatsappNumber={settings.whatsappNumber}
        deliveryZones={deliveryZones}
      />

      {/* Related */}
      {related.length > 0 && (
        <section className="space-y-6 pt-8 border-t border-[#6B5F4F]/15">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-[#6B5F4F]">
              Também pode gostar
            </p>
            <h2 className="font-display text-3xl font-semibold text-[#0B0B0B] mt-1">
              Perfumes Relacionados
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
