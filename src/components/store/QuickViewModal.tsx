"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { X, ShoppingBag, Minus, Plus, Star, ArrowRight } from "lucide-react";
import { formatKz, parseImages } from "@/lib/format";
import { useCart } from "@/components/store/CartContext";
import type { ProductCardItem } from "@/components/store/ProductCard";

export function QuickViewModal() {
  const { addItem } = useCart();
  const [product, setProduct] = useState<ProductCardItem | null>(null);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    function onOpen(e: Event) {
      const detail = (e as CustomEvent<ProductCardItem>).detail;
      if (detail) {
        setProduct(detail);
        setQty(1);
      }
    }
    window.addEventListener("ls-quick-view", onOpen);
    return () => window.removeEventListener("ls-quick-view", onOpen);
  }, []);

  if (!product) return null;

  const isOut = product.stock <= 0;
  const hasPromo = Boolean(
    product.promoPrice && product.promoPrice < product.price
  );
  const unitPrice = hasPromo ? product.promoPrice! : product.price;
  const img =
    parseImages(product.images)[0] ||
    "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=80";

  function handleAdd() {
    if (!product || isOut) return;
    addItem({
      productId: product.id,
      name: product.name,
      brandName: product.brand.name,
      volume: product.volume,
      sku: product.sku || product.slug.toUpperCase(),
      unitPrice,
      quantity: qty,
      maxStock: product.stock,
      image: img,
    });
    setProduct(null);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={() => setProduct(null)}
        className="fixed inset-0 bg-black/60 backdrop-blur-xs"
      />
      <div className="relative z-10 bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-black/10 grid grid-cols-1 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setProduct(null)}
          aria-label="Fechar visualização rápida"
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/90 text-[#0B0B0B] shadow-md flex items-center justify-center hover:bg-[#0B0B0B] hover:text-[#D4AF37] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Image */}
        <div className="aspect-square sm:aspect-auto bg-[#F8F5EC]">
          <img
            src={img}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Details */}
        <div className="p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="uppercase tracking-[0.2em] text-[#856817] font-semibold">
                {product.brand.name}
              </span>
              <span className="inline-flex items-center gap-1 font-medium text-[#0B0B0B]">
                <Star className="w-3.5 h-3.5 fill-[#D4AF37] text-[#D4AF37]" />
                4.9
              </span>
            </div>

            <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B0B0B] leading-tight">
              {product.name}
            </h3>

            <p className="text-xs text-[#6B5F4F]">
              {product.volume}
              {product.concentration ? ` · ${product.concentration}` : ""} ·{" "}
              {product.category.name}
            </p>

            <div className="pt-2">
              {hasPromo && (
                <p className="text-xs text-[#6B5F4F] line-through tabular-nums">
                  {formatKz(product.price)}
                </p>
              )}
              <p className="text-2xl font-bold text-[#0B0B0B] tabular-nums">
                {formatKz(unitPrice)}
              </p>
              <p className="text-[11px] text-[#6B5F4F] mt-0.5">
                {isOut
                  ? "Produto esgotado"
                  : `${product.stock} unidades em estoque · MULTICAIXA Express`}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {!isOut && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#6B5F4F]">
                    Quantidade
                  </span>
                  <div className="inline-flex items-center rounded-full border border-black/15">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      className="p-2 hover:text-[#856817] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center text-xs font-semibold">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQty((q) => Math.min(product.stock, q + 1))
                      }
                      className="p-2 hover:text-[#856817] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleAdd}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-full bg-[#0B0B0B] text-[#D4AF37] text-xs font-semibold hover:bg-[#D4AF37] hover:text-[#0B0B0B] transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Adicionar à Sacola · {formatKz(unitPrice * qty)}
                </button>
              </>
            )}

            <Link
              href={`/perfume/${product.slug}`}
              onClick={() => setProduct(null)}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold text-[#856817] hover:text-[#0B0B0B]"
            >
              Ver notas olfativas e volumes
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
