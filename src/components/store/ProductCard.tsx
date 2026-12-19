"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ShoppingBag, Check, Heart, Star, Eye } from "lucide-react";
import { formatKz, parseImages } from "@/lib/format";
import { useCart } from "@/components/store/CartContext";

export interface ProductCardItem {
  id: string;
  name: string;
  slug: string;
  sku?: string;
  volume: string;
  concentration: string | null;
  price: number;
  promoPrice: number | null;
  stock: number;
  images: string[] | string;
  isNew: boolean;
  isBestseller: boolean;
  brand: { name: string };
  category: { name: string; slug?: string };
}

export function ProductCard({ product }: { product: ProductCardItem }) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const [isFav, setIsFav] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("lsperfumes_favs_v1");
      const arr: string[] = raw ? JSON.parse(raw) : [];
      setIsFav(arr.includes(product.id));
    } catch {
      // ignore
    }
  }, [product.id]);

  const isOutOfStock = product.stock <= 0;
  const hasPromo = Boolean(
    product.promoPrice && product.promoPrice < product.price
  );
  const effectivePrice = hasPromo ? product.promoPrice! : product.price;
  const discountPct = hasPromo
    ? Math.round(((product.price - product.promoPrice!) / product.price) * 100)
    : 0;
  const imageList = parseImages(product.images);
  const imageSrc =
    imageList[0] ||
    "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=80";

  function toggleFav(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    try {
      const raw = localStorage.getItem("lsperfumes_favs_v1");
      const arr: string[] = raw ? JSON.parse(raw) : [];
      const next = arr.includes(product.id)
        ? arr.filter((id) => id !== product.id)
        : [...arr, product.id];
      localStorage.setItem("lsperfumes_favs_v1", JSON.stringify(next));
      setIsFav(next.includes(product.id));
      window.dispatchEvent(new Event("ls-favs-updated"));
    } catch {
      // ignore
    }
  }

  function handleQuickAdd(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    addItem({
      productId: product.id,
      name: product.name,
      brandName: product.brand.name,
      volume: product.volume,
      sku: product.sku || product.slug.toUpperCase(),
      unitPrice: effectivePrice,
      quantity: 1,
      maxStock: product.stock,
      image: imageSrc,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1600);
  }

  return (
    <article className="group h-full flex flex-col bg-white rounded-2xl overflow-hidden border border-black/[0.07] hover:border-[#D4AF37]/70 hover:shadow-[0_14px_34px_rgba(11,11,11,0.08)] hover:-translate-y-1 transition-all duration-300">
      {/* Studio Image Container */}
      <div className="relative aspect-[4/4.2] bg-[#F8F5EC] overflow-hidden">
        <Link href={`/perfume/${product.slug}`} className="block w-full h-full">
          <img
            src={imageSrc}
            alt={`${product.brand.name} ${product.name}`}
            className={`w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-107 ${
              isOutOfStock ? "opacity-55 grayscale-[40%]" : ""
            }`}
            loading="lazy"
          />
        </Link>

        {/* Top-Left Promo / New Badge (Natura clean pill style) */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {isOutOfStock ? (
            <span className="px-2.5 py-1 rounded-full bg-[#0B0B0B]/85 text-white text-[10px] font-semibold uppercase tracking-wider">
              Esgotado
            </span>
          ) : hasPromo ? (
            <span className="px-2.5 py-1 rounded-full bg-[#0B0B0B] text-[#D4AF37] text-[10px] font-bold tracking-wider uppercase shadow-sm">
              -{discountPct}% OFF
            </span>
          ) : product.isNew ? (
            <span className="px-2.5 py-1 rounded-full bg-white/95 text-[#856817] text-[10px] font-bold tracking-wider uppercase shadow-xs">
              Lançamento
            </span>
          ) : null}
        </div>

        {/* Top-Right Interactive Favorite Heart (Natura signature) */}
        <button
          type="button"
          onClick={toggleFav}
          aria-label={isFav ? "Remover dos favoritos" : "Adicionar aos favoritos"}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur-xs shadow-xs flex items-center justify-center text-[#0B0B0B] hover:scale-110 active:scale-95 transition-transform cursor-pointer"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              isFav ? "fill-[#D4AF37] text-[#D4AF37]" : "text-[#6B5F4F]"
            }`}
          />
        </button>

        {/* Volume Pill */}
        <span className="absolute bottom-3 left-3 px-2.5 py-0.5 rounded-full bg-white/90 backdrop-blur-xs text-[#0B0B0B] text-[10px] font-semibold shadow-2xs">
          {product.volume}
        </span>

        {/* Hover Quick View Button (assinatura Natura) */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            window.dispatchEvent(
              new CustomEvent("ls-quick-view", { detail: product })
            );
          }}
          className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 text-[#0B0B0B] text-[11px] font-semibold shadow-md opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 hover:bg-[#0B0B0B] hover:text-[#D4AF37] transition-all duration-300 cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5" />
          Olhada Rápida
        </button>
      </div>

      {/* Card Body — Fixed rhythm so every card in a row aligns identically */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <Link href={`/perfume/${product.slug}`} className="block space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#6B5F4F] font-semibold truncate">
              {product.brand.name}
            </span>
            <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#0B0B0B] shrink-0">
              <Star className="w-3 h-3 fill-[#D4AF37] text-[#D4AF37]" />
              4.9
            </span>
          </div>

          <h3 className="text-[15px] font-semibold text-[#0B0B0B] group-hover:text-[#856817] transition-colors line-clamp-2 min-h-[42px] leading-snug">
            {product.name}
            {product.concentration ? ` — ${product.concentration}` : ""}
          </h3>
        </Link>

        {/* Price + Full-Width Rounded Pill CTA */}
        <div className="space-y-3 pt-1">
          <div className="min-h-[48px] flex flex-col justify-end">
            {hasPromo ? (
              <p className="text-xs text-[#6B5F4F] line-through tabular-nums">
                {formatKz(product.price)}
              </p>
            ) : (
              <p className="text-[11px] text-[#6B5F4F]">{product.category.name}</p>
            )}
            <p className="text-lg font-bold text-[#0B0B0B] tabular-nums leading-tight">
              {formatKz(effectivePrice)}
            </p>
            <p className="text-[10px] text-[#6B5F4F] mt-0.5">
              MULTICAIXA Express ou na entrega
            </p>
          </div>

          {isOutOfStock ? (
            <Link
              href={`/perfume/${product.slug}`}
              className="w-full inline-flex items-center justify-center py-2.5 px-4 rounded-full border border-black/15 text-[#6B5F4F] text-xs font-semibold hover:border-[#0B0B0B] hover:text-[#0B0B0B] transition-colors"
            >
              Avise-me
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleQuickAdd}
              className={`w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full text-xs font-semibold tracking-wide transition-all duration-200 cursor-pointer active:scale-[0.98] ${
                justAdded
                  ? "bg-emerald-700 text-white"
                  : "bg-[#0B0B0B] text-[#F8F5EC] hover:bg-[#D4AF37] hover:text-[#0B0B0B]"
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Na Sacola!
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5" />
                  Comprar
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
