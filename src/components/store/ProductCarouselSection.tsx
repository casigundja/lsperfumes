"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard, type ProductCardItem } from "@/components/store/ProductCard";

interface ProductCarouselSectionProps {
  eyebrow: string;
  title: string;
  ctaLabel: string;
  ctaHref: string;
  products: ProductCardItem[];
}

export function ProductCarouselSection({
  eyebrow,
  title,
  ctaLabel,
  ctaHref,
  products,
}: ProductCarouselSectionProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  if (products.length === 0) return null;

  function scrollByDir(dir: -1 | 1) {
    const el = scrollerRef.current;
    if (!el) return;
    const distance = Math.max(300, Math.round(el.clientWidth * 0.8));
    el.scrollBy({ left: dir * distance, behavior: "smooth" });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#856817] font-semibold">
            {eyebrow}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B0B0B] mt-1">
            {title}
          </h2>
        </div>

        <Link
          href={ctaHref}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#856817] hover:text-[#0B0B0B] transition-colors"
        >
          {ctaLabel}
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Horizontal Carousel with Floating White Edge Arrows */}
      <div className="relative">
        <button
          type="button"
          onClick={() => scrollByDir(-1)}
          aria-label={`Anterior em ${title}`}
          className="hidden md:flex absolute -left-4 top-[42%] -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white border border-black/10 text-[#0B0B0B] shadow-md items-center justify-center hover:bg-[#0B0B0B] hover:text-[#D4AF37] transition-all cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div
          ref={scrollerRef}
          className="flex gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory py-2 -mx-4 px-4 sm:mx-0 sm:px-0"
        >
          {products.map((product) => (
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
          aria-label={`Próximo em ${title}`}
          className="hidden md:flex absolute -right-4 top-[42%] -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white border border-black/10 text-[#0B0B0B] shadow-md items-center justify-center hover:bg-[#0B0B0B] hover:text-[#D4AF37] transition-all cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
