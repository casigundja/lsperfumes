"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard, type ProductCardItem } from "@/components/store/ProductCard";

interface TabOption {
  slug: string;
  label: string;
}

interface TabbedProductShelfProps {
  eyebrow: string;
  title: string;
  tabs: TabOption[];
  products: ProductCardItem[];
}

export function TabbedProductShelf({
  eyebrow,
  title,
  tabs,
  products,
}: TabbedProductShelfProps) {
  const [activeTab, setActiveTab] = useState("all");
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  const filtered =
    activeTab === "all"
      ? products
      : products.filter((p) => p.category.slug === activeTab);

  const displayProducts = filtered.length > 0 ? filtered : products;

  function scrollByDir(dir: -1 | 1) {
    const el = scrollerRef.current;
    if (!el) return;
    const distance = Math.max(300, Math.round(el.clientWidth * 0.8));
    el.scrollBy({ left: dir * distance, behavior: "smooth" });
  }

  return (
    <div className="space-y-6">
      {/* Header + Interactive Category Tabs (assinatura Natura) */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#856817] font-semibold">
            {eyebrow}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B0B0B] mt-1">
            {title}
          </h2>
        </div>

        <Link
          href={
            activeTab === "all"
              ? "/catalogo"
              : `/catalogo?categoria=${activeTab}`
          }
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#856817] hover:text-[#0B0B0B] transition-colors"
        >
          Ver tudo
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => {
            setActiveTab("all");
            scrollerRef.current?.scrollTo({ left: 0, behavior: "smooth" });
          }}
          className={`shrink-0 px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
            activeTab === "all"
              ? "bg-[#0B0B0B] text-[#D4AF37] shadow-xs"
              : "bg-[#F8F5EC] text-[#6B5F4F] hover:text-[#0B0B0B] hover:bg-[#EFE9DA]"
          }`}
        >
          Todos
        </button>
        {tabs.map((tab) => (
          <button
            key={tab.slug}
            type="button"
            onClick={() => {
              setActiveTab(tab.slug);
              scrollerRef.current?.scrollTo({ left: 0, behavior: "smooth" });
            }}
            className={`shrink-0 px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              activeTab === tab.slug
                ? "bg-[#0B0B0B] text-[#D4AF37] shadow-xs"
                : "bg-[#F8F5EC] text-[#6B5F4F] hover:text-[#0B0B0B] hover:bg-[#EFE9DA]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Carousel with Floating Edge Arrows */}
      <div className="relative group/shelf">
        <button
          type="button"
          onClick={() => scrollByDir(-1)}
          aria-label="Rolar para a esquerda"
          className="hidden md:flex absolute -left-4 top-[42%] -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white border border-black/10 text-[#0B0B0B] shadow-md items-center justify-center hover:bg-[#0B0B0B] hover:text-[#D4AF37] transition-all cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div
          ref={scrollerRef}
          className="flex gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory py-2 -mx-4 px-4 sm:mx-0 sm:px-0"
        >
          {displayProducts.map((product) => (
            <div
              key={product.id}
              className="snap-start shrink-0 w-[250px] sm:w-[270px] lg:w-[282px]"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => scrollByDir(1)}
          aria-label="Rolar para a direita"
          className="hidden md:flex absolute -right-4 top-[42%] -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white border border-black/10 text-[#0B0B0B] shadow-md items-center justify-center hover:bg-[#0B0B0B] hover:text-[#D4AF37] transition-all cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
