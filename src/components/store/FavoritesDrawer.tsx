"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { X, Heart, ShoppingBag, Trash2 } from "lucide-react";
import { formatKz } from "@/lib/format";
import { useCart } from "@/components/store/CartContext";

interface FavProduct {
  id: string;
  name: string;
  slug: string;
  sku: string;
  volume: string;
  price: number;
  promoPrice: number | null;
  stock: number;
  images: string[];
  brand: { name: string };
}

export function FavoritesDrawer() {
  const { addItem } = useCart();
  const [open, setOpen] = useState(false);
  const [products, setProducts] = useState<FavProduct[]>([]);
  const [loading, setLoading] = useState(false);

  async function loadFavs() {
    try {
      const raw = localStorage.getItem("lsperfumes_favs_v1");
      const ids: string[] = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(ids) || ids.length === 0) {
        setProducts([]);
        return;
      }
      setLoading(true);
      const res = await fetch(
        `/api/products/by-ids?ids=${encodeURIComponent(ids.join(","))}`
      );
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    function handleOpen() {
      setOpen(true);
      loadFavs();
    }
    window.addEventListener("ls-open-favs", handleOpen);
    return () => window.removeEventListener("ls-open-favs", handleOpen);
  }, []);

  function removeFav(id: string) {
    try {
      const raw = localStorage.getItem("lsperfumes_favs_v1");
      const arr: string[] = raw ? JSON.parse(raw) : [];
      const next = arr.filter((x) => x !== id);
      localStorage.setItem("lsperfumes_favs_v1", JSON.stringify(next));
      setProducts((prev) => prev.filter((p) => p.id !== id));
      window.dispatchEvent(new Event("ls-favs-updated"));
    } catch {
      // ignore
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        onClick={() => setOpen(false)}
        className="fixed inset-0 bg-black/60 backdrop-blur-xs"
      />
      <div className="relative z-10 w-full max-w-md bg-[#F8F5EC] text-[#0B0B0B] h-full flex flex-col shadow-2xl">
        <div className="px-6 py-5 bg-[#0B0B0B] text-[#F8F5EC] border-b border-[#D4AF37]/30 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Heart className="w-5 h-5 fill-[#D4AF37] text-[#D4AF37]" />
            <h2 className="font-display text-xl font-medium tracking-wide">
              Meus Favoritos ({products.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Fechar favoritos"
            className="p-1.5 rounded-lg text-[#F8F5EC]/70 hover:text-[#D4AF37] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {loading ? (
            <p className="text-xs text-[#6B5F4F] text-center py-12">
              A carregar favoritos...
            </p>
          ) : products.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <Heart className="w-10 h-10 text-[#6B5F4F]/35 mx-auto" />
              <p className="font-display text-2xl text-[#0B0B0B]">
                Nenhum perfume favorito ainda
              </p>
              <p className="text-xs text-[#6B5F4F]">
                Clique no coração nos perfumes para guardar as suas escolhas aqui.
              </p>
            </div>
          ) : (
            products.map((p) => {
              const unitPrice = p.promoPrice ?? p.price;
              const img =
                p.images[0] ||
                "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=300&q=60";
              return (
                <div
                  key={p.id}
                  className="bg-white rounded-xl p-3.5 border border-black/[0.07] flex gap-3.5"
                >
                  <Link
                    href={`/perfume/${p.slug}`}
                    onClick={() => setOpen(false)}
                    className="w-16 h-20 rounded-lg overflow-hidden bg-[#0B0B0B] shrink-0"
                  >
                    <img
                      src={img}
                      alt={p.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/perfume/${p.slug}`}
                        onClick={() => setOpen(false)}
                        className="min-w-0"
                      >
                        <p className="text-[10px] uppercase tracking-widest text-[#6B5F4F]">
                          {p.brand.name} · {p.volume}
                        </p>
                        <p className="text-sm font-semibold text-[#0B0B0B] truncate">
                          {p.name}
                        </p>
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeFav(p.id)}
                        className="text-[#6B5F4F] hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-sm font-bold text-[#0B0B0B] tabular-nums">
                        {formatKz(unitPrice)}
                      </span>
                      {p.stock > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            addItem({
                              productId: p.id,
                              name: p.name,
                              brandName: p.brand.name,
                              volume: p.volume,
                              sku: p.sku,
                              unitPrice,
                              quantity: 1,
                              maxStock: p.stock,
                              image: img,
                            });
                            setOpen(false);
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0B0B0B] text-[#D4AF37] text-[11px] font-semibold hover:bg-[#D4AF37] hover:text-[#0B0B0B] transition-colors cursor-pointer"
                        >
                          <ShoppingBag className="w-3 h-3" />
                          Comprar
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
