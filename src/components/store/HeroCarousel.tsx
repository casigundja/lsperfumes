"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

interface BannerItem {
  id: string;
  title: string;
  subtitle: string | null;
  badge: string | null;
  imageUrl: string | null;
  ctaText: string;
  ctaLink: string;
}

const DEFAULT_HERO_IMAGE =
  "https://images.unsplash.com/photo-1595425970377-c9703cf48b6d?auto=format&fit=crop&w=1800&q=85";

export function HeroCarousel({
  banners,
}: {
  banners: BannerItem[];
  whatsappNumber?: string;
}) {
  const [index, setIndex] = useState(0);

  const items: BannerItem[] =
    banners.length > 0
      ? banners
      : [
          {
            id: "fallback",
            title: "Elegância em cada essência.",
            subtitle:
              "Descubra a curadoria exclusiva de perfumes originais em Angola com entrega rápida e compra direta pelo WhatsApp.",
            badge: "Coleção Exclusiva · Angola",
            imageUrl: DEFAULT_HERO_IMAGE,
            ctaText: "Explorar Catálogo",
            ctaLink: "/catalogo",
          },
        ];

  useEffect(() => {
    if (items.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % items.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [items.length]);

  const current = items[index % items.length];
  const heroImg = current.imageUrl || DEFAULT_HERO_IMAGE;

  return (
    <section className="relative w-full h-[520px] sm:h-[580px] lg:h-[680px] lg:-mt-[104px] bg-[#0B0B0B] overflow-hidden group">
      {/* Full-bleed edge-to-edge background photography extending behind the frosted pill bar */}
      <img
        key={current.id}
        src={heroImg}
        alt={current.title}
        className="absolute inset-0 w-full h-full object-cover object-center transition-all duration-700 scale-[1.01]"
      />

      {/* Refined editorial scrim on left for effortless legibility */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0B]/85 via-[#0B0B0B]/45 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B]/55 via-transparent to-transparent" />

      {/* Content Container (padded below the floating glassmorphic pill bar) */}
      <div className="relative z-10 h-full max-w-7xl mx-auto px-6 sm:px-14 lg:px-16 lg:pt-24 flex items-center">
        <div className="max-w-xl space-y-5 text-[#F8F5EC]">
          {current.badge && (
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/50 backdrop-blur-xs text-[#D4AF37] text-[11px] font-semibold uppercase tracking-[0.22em]">
              {current.badge}
            </span>
          )}

          <h1 className="font-display text-4xl sm:text-5xl lg:text-[62px] font-semibold leading-[1.06] tracking-tight text-white">
            {current.title}
          </h1>

          {current.subtitle && (
            <p className="text-sm sm:text-base lg:text-lg text-[#F8F5EC]/85 leading-relaxed max-w-lg font-light">
              {current.subtitle}
            </p>
          )}

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link
              href={current.ctaLink}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#D4AF37] text-[#0B0B0B] text-sm font-semibold hover:bg-[#E6C766] shadow-lg shadow-black/25 transition-all hover:scale-[1.02]"
            >
              {current.ctaText}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/catalogo?promo=true"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/15 backdrop-blur-md border border-white/30 text-white text-sm font-medium hover:bg-white/25 transition-all"
            >
              Ver Ofertas
            </Link>
          </div>
        </div>
      </div>

      {/* Always-Visible Translucent Edge Prev / Next Circles (idêntico ao print!) */}
      {items.length > 1 && (
        <>
          <button
            type="button"
            onClick={() =>
              setIndex((prev) => (prev - 1 + items.length) % items.length)
            }
            aria-label="Banner anterior"
            className="flex absolute left-4 sm:left-6 top-1/2 lg:top-[56%] -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/35 backdrop-blur-md border border-white/25 text-white shadow-lg items-center justify-center hover:bg-[#D4AF37] hover:text-[#0B0B0B] hover:border-[#D4AF37] transition-all cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setIndex((prev) => (prev + 1) % items.length)}
            aria-label="Próximo banner"
            className="flex absolute right-4 sm:right-6 top-1/2 lg:top-[56%] -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/35 backdrop-blur-md border border-white/25 text-white shadow-lg items-center justify-center hover:bg-[#D4AF37] hover:text-[#0B0B0B] hover:border-[#D4AF37] transition-all cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Bottom Pill Dots */}
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/35 backdrop-blur-md">
            {items.map((item, i) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Slide ${i + 1}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  i === index
                    ? "w-7 bg-[#D4AF37]"
                    : "w-2 bg-white/50 hover:bg-white"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
