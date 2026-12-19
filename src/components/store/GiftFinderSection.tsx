"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Gift, ArrowRight } from "lucide-react";
import { ProductCard, type ProductCardItem } from "@/components/store/ProductCard";

interface GiftFinderProps {
  products: ProductCardItem[];
}

const PROFILES = [
  { id: "all", label: "Todos" },
  { id: "masculino", label: "Para Ele" },
  { id: "feminino", label: "Para Ela" },
  { id: "unissexo", label: "Unissexo" },
  { id: "nicho-e-luxo", label: "Nicho & Luxo" },
];

const BUDGETS = [
  { id: "all", label: "Qualquer valor" },
  { id: "95000", label: "Até 95.000 Kz" },
  { id: "130000", label: "Até 130.000 Kz" },
  { id: "premium", label: "Acima de 130.000 Kz" },
];

export function GiftFinderSection({ products }: GiftFinderProps) {
  const [profile, setProfile] = useState("all");
  const [budget, setBudget] = useState("all");

  const matches = products
    .filter((p) => p.stock > 0)
    .filter((p) => profile === "all" || p.category.slug === profile)
    .filter((p) => {
      const price = p.promoPrice ?? p.price;
      if (budget === "all") return true;
      if (budget === "95000") return price <= 95000;
      if (budget === "130000") return price <= 130000;
      if (budget === "premium") return price > 130000;
      return true;
    })
    .slice(0, 4);

  return (
    <section
      id="presentes"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16"
    >
      <div className="rounded-3xl bg-[#F8F5EC] border border-[#6B5F4F]/15 p-6 sm:p-10 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2">
            <p className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.26em] text-[#856817] font-semibold">
              <Gift className="w-4 h-4" />
              Buscador de Presentes LS
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B0B0B]">
              Encontre o presente perfeito
            </h2>
            <p className="text-xs sm:text-sm text-[#6B5F4F]">
              Escolha o perfil e a faixa de preço em Kz para ver as melhores sugestões disponíveis em estoque.
            </p>
          </div>

          <div className="space-y-3">
            {/* Profile Pills */}
            <div className="flex flex-wrap gap-2">
              {PROFILES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setProfile(item.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    profile === item.id
                      ? "bg-[#0B0B0B] text-[#D4AF37]"
                      : "bg-white text-[#0B0B0B]/80 border border-black/10 hover:border-[#D4AF37]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Budget Pills */}
            <div className="flex flex-wrap gap-2">
              {BUDGETS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setBudget(item.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                    budget === item.id
                      ? "bg-[#D4AF37] text-[#0B0B0B] font-semibold"
                      : "bg-white text-[#6B5F4F] border border-black/10 hover:border-[#D4AF37]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live Filtered Recommendations */}
        {matches.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 text-center space-y-3 border border-black/[0.06]">
            <p className="font-display text-2xl text-[#0B0B0B]">
              Nenhum perfume nesta combinação exata.
            </p>
            <button
              type="button"
              onClick={() => {
                setProfile("all");
                setBudget("all");
              }}
              className="px-5 py-2 rounded-full bg-[#0B0B0B] text-[#D4AF37] text-xs font-semibold cursor-pointer"
            >
              Ver todas as sugestões
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {matches.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        <div className="flex justify-center pt-1">
          <Link
            href="/catalogo"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#856817] hover:text-[#0B0B0B]"
          >
            Ver todas as opções de presentes no catálogo
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
