import React from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { formatKz } from "@/lib/format";

export interface ProductCardItem {
  id: string;
  name: string;
  slug: string;
  volume: string;
  concentration: string | null;
  price: number;
  promoPrice: number | null;
  stock: number;
  images: string[];
  isNew: boolean;
  isBestseller: boolean;
  brand: { name: string };
  category: { name: string };
}

export function ProductCard({ product }: { product: ProductCardItem }) {
  const isOutOfStock = product.stock <= 0;
  const hasPromo = Boolean(product.promoPrice && product.promoPrice < product.price);
  const effectivePrice = hasPromo ? product.promoPrice! : product.price;
  const discountPct = hasPromo
    ? Math.round(((product.price - product.promoPrice!) / product.price) * 100)
    : 0;
  const imageSrc =
    product.images[0] ||
    "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=80";

  return (
    <Link
      href={`/perfume/${product.slug}`}
      className="group flex flex-col bg-white rounded-xl overflow-hidden border border-[#6B5F4F]/15 hover:border-[#D4AF37]/60 hover:shadow-xl hover:shadow-black/5 transition-all duration-300"
    >
      {/* Image */}
      <div className="relative aspect-[4/5] bg-[#141414] overflow-hidden">
        <img
          src={imageSrc}
          alt={`${product.brand.name} ${product.name}`}
          className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${
            isOutOfStock ? "opacity-50 grayscale-[40%]" : ""
          }`}
          loading="lazy"
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {isOutOfStock ? (
            <span className="px-2.5 py-1 rounded bg-[#0B0B0B]/90 text-[#F8F5EC] text-[11px] font-medium tracking-wider uppercase border border-[#F8F5EC]/20">
              Esgotado
            </span>
          ) : (
            <>
              {hasPromo && (
                <span className="px-2.5 py-1 rounded bg-[#D4AF37] text-[#0B0B0B] text-[11px] font-semibold tracking-wider uppercase">
                  -{discountPct}% Promoção
                </span>
              )}
              {product.isNew && (
                <span className="px-2.5 py-1 rounded bg-[#0B0B0B]/90 text-[#D4AF37] text-[11px] font-medium tracking-wider uppercase border border-[#D4AF37]/40">
                  Novidade
                </span>
              )}
              {product.isBestseller && !hasPromo && !product.isNew && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#0B0B0B]/85 text-[#F8F5EC] text-[11px] font-medium tracking-wider uppercase">
                  <Sparkles className="w-3 h-3 text-[#D4AF37]" />
                  Mais Vendido
                </span>
              )}
            </>
          )}
        </div>

        <span className="absolute bottom-3 right-3 px-2 py-0.5 rounded bg-[#0B0B0B]/75 backdrop-blur-sm text-[#F8F5EC] text-[11px]">
          {product.volume}
        </span>
      </div>

      {/* Info */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#6B5F4F] font-medium">
            {product.brand.name} · {product.category.name}
          </p>
          <h3 className="font-display text-xl font-semibold text-[#0B0B0B] mt-1 group-hover:text-[#B08D26] transition-colors line-clamp-1">
            {product.name}
          </h3>
          {product.concentration && (
            <p className="text-xs text-[#6B5F4F] mt-0.5">{product.concentration}</p>
          )}
        </div>

        <div className="pt-2 border-t border-[#6B5F4F]/10 flex items-end justify-between gap-2">
          <div>
            {hasPromo && (
              <p className="text-xs text-[#6B5F4F] line-through">
                {formatKz(product.price)}
              </p>
            )}
            <p className="text-base sm:text-lg font-semibold text-[#0B0B0B]">
              {formatKz(effectivePrice)}
            </p>
          </div>

          <span
            className={`text-xs font-medium px-2.5 py-1 rounded-md ${
              isOutOfStock
                ? "bg-red-50 text-red-700"
                : "bg-[#F8F5EC] text-[#0B0B0B] group-hover:bg-[#D4AF37] transition-colors"
            }`}
          >
            {isOutOfStock ? "Indisponível" : "Ver perfume"}
          </span>
        </div>
      </div>
    </Link>
  );
}
