import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getActiveBrands, getActiveCategories } from "@/lib/store-data";
import { ProductCard } from "@/components/store/ProductCard";
import { CatalogFilters } from "@/components/store/CatalogFilters";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Catálogo de Perfumes",
  description:
    "Explore todos os perfumes originais da LS Perfumes em Angola. Filtre por categoria, marca, preço em Kz e disponibilidade.",
};

interface CatalogPageProps {
  searchParams: Promise<{
    q?: string;
    categoria?: string;
    marca?: string;
    ordenar?: string;
    disponivel?: string;
    promo?: string;
    maxPrice?: string;
  }>;
}

export default async function CatalogPage({ searchParams }: CatalogPageProps) {
  const params = await searchParams;
  const q = params.q?.trim() || "";
  const categoria = params.categoria || "";
  const marca = params.marca || "";
  const ordenar = params.ordenar || "featured";
  const disponivel = params.disponivel === "true";
  const promo = params.promo === "true";
  const maxPriceNum = params.maxPrice ? Number(params.maxPrice) : undefined;

  const where: Prisma.ProductWhereInput = {
    isActive: true,
    deletedAt: null,
    ...(categoria ? { category: { slug: categoria } } : {}),
    ...(marca ? { brand: { slug: marca } } : {}),
    ...(disponivel ? { stock: { gt: 0 } } : {}),
    ...(promo ? { promoPrice: { not: null } } : {}),
    ...(maxPriceNum && !Number.isNaN(maxPriceNum)
      ? {
          OR: [
            { promoPrice: { lte: maxPriceNum } },
            { promoPrice: null, price: { lte: maxPriceNum } },
          ],
        }
      : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { description: { contains: q, mode: "insensitive" } },
            { olfactoryNotes: { contains: q, mode: "insensitive" } },
            { brand: { name: { contains: q, mode: "insensitive" } } },
            { category: { name: { contains: q, mode: "insensitive" } } },
          ],
        }
      : {}),
  };

  let orderBy: Prisma.ProductOrderByWithRelationInput[] = [
    { featured: "desc" },
    { createdAt: "desc" },
  ];
  if (ordenar === "newest") orderBy = [{ isNew: "desc" }, { createdAt: "desc" }];
  if (ordenar === "bestseller")
    orderBy = [{ isBestseller: "desc" }, { createdAt: "desc" }];
  if (ordenar === "price_asc") orderBy = [{ price: "asc" }];
  if (ordenar === "price_desc") orderBy = [{ price: "desc" }];

  const [products, categories, brands] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        brand: { select: { name: true } },
        category: { select: { name: true } },
      },
      orderBy,
    }),
    getActiveCategories(),
    getActiveBrands(),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-[0.28em] text-[#6B5F4F] font-medium">
          LS Perfumes · Angola
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#0B0B0B]">
          Catálogo de Perfumes
        </h1>
        <p className="text-sm text-[#6B5F4F]">
          {products.length}{" "}
          {products.length === 1 ? "fragrância encontrada" : "fragrâncias encontradas"}
        </p>
      </div>

      {/* Filters */}
      <CatalogFilters
        categories={categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug }))}
        brands={brands.map((b) => ({ id: b.id, name: b.name, slug: b.slug }))}
        initial={{
          q,
          categoria,
          marca,
          ordenar,
          disponivel,
          promo,
          maxPrice: params.maxPrice || "",
        }}
      />

      {/* Product Grid */}
      {products.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#6B5F4F]/15 p-12 text-center space-y-4">
          <p className="font-display text-2xl text-[#0B0B0B]">
            Nenhum perfume corresponde aos filtros selecionados.
          </p>
          <p className="text-sm text-[#6B5F4F]">
            Experimente limpar os filtros ou pesquisar por outra marca ou categoria.
          </p>
          <Link
            href="/catalogo"
            className="inline-flex px-5 py-2.5 rounded-lg bg-[#0B0B0B] text-[#D4AF37] text-sm font-medium"
          >
            Ver todo o catálogo
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
