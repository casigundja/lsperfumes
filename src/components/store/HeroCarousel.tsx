"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  ShieldCheck,
  Truck,
  Sparkles,
} from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/format";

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
  "https://images.unsplash.com/photo-1595425970377-c9703cf48b6d?auto=format&fit=crop&w=1600&q=85";

export function HeroCarousel({
  banners,
  whatsappNumber,
}: {
  banners: BannerItem[];
  whatsappNumber: string;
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
              "Perfumaria premium selecionada para Angola. Explore o catálogo e encomende diretamente pelo WhatsApp.",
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
    }, 8000);
    return () => clearInterval(timer);
  }, [items.length]);

  const current = items[index % items.length];
  const heroImg = current.imageUrl || DEFAULT_HERO_IMAGE;
  const waUrl = buildWhatsAppUrl(
    whatsappNumber,
    "Olá, LS Perfumes! Gostaria de receber recomendações de perfumes disponíveis."
  );

  return (
    <section className="relative bg-[#0B0B0B] text-[#F8F5EC] overflow-hidden">
      {/* Subtle Atmospheric Backdrop */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_40%,rgba(212,175,55,0.16),transparent_58%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_15%_80%,rgba(107,95,79,0.14),transparent_55%)]" />
      </div>

      {/* Main Split Editorial Layout */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Copy Column */}
          <div className="lg:col-span-7 space-y-6">
            {current.badge && (
              <div className="inline-flex items-center gap-3">
                <span className="h-px w-8 bg-[#D4AF37]" />
                <span className="text-[11px] sm:text-xs uppercase tracking-[0.32em] text-[#D4AF37] font-medium">
                  {current.badge}
                </span>
              </div>
            )}

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[64px] font-medium leading-[1.06] tracking-tight text-[#F8F5EC]">
              {current.title}
            </h1>

            {current.subtitle && (
              <p className="text-base sm:text-lg text-[#F8F5EC]/75 leading-relaxed max-w-xl font-light">
                {current.subtitle}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href={current.ctaLink}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-lg bg-[#D4AF37] text-[#0B0B0B] text-sm font-semibold tracking-wide hover:bg-[#E6C766] shadow-lg shadow-[#D4AF37]/15 transition-all"
              >
                {current.ctaText}
                <ArrowRight className="w-4 h-4" />
              </Link>

              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg bg-white/[0.03] border border-[#D4AF37]/45 text-[#F8F5EC] text-sm font-medium hover:border-[#D4AF37] hover:bg-[#D4AF37]/10 transition-all"
              >
                <MessageCircle className="w-4 h-4 text-[#D4AF37]" />
                Comprar pelo WhatsApp
              </a>
            </div>
          </div>

          {/* Right Framed Luxury Visual Showcase */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              {/* Outer subtle gold offset frame */}
              <div
                aria-hidden="true"
                className="hidden sm:block absolute -inset-3 rounded-2xl border border-[#D4AF37]/25 pointer-events-none"
              />

              <div className="relative aspect-[4/4.6] sm:aspect-[4/4.4] rounded-2xl overflow-hidden bg-[#141414] border border-[#D4AF37]/35 shadow-2xl shadow-black/60">
                <img
                  key={current.id}
                  src={heroImg}
                  alt={current.title}
                  className="w-full h-full object-cover object-center transition-all duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B]/80 via-transparent to-[#0B0B0B]/15" />

                {/* Subtle editorial caption inside frame */}
                <div className="absolute bottom-4 left-4 right-4 p-4 rounded-xl bg-[#0B0B0B]/75 backdrop-blur-md border border-[#D4AF37]/25 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.26em] text-[#D4AF37]">
                      Alta Perfumaria
                    </p>
                    <p className="font-display text-lg text-[#F8F5EC] leading-snug">
                      Seleção Original · Angola
                    </p>
                  </div>
                  <Link
                    href="/catalogo"
                    className="shrink-0 px-3 py-1.5 rounded-md bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[11px] font-medium text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#0B0B0B] transition-colors"
                  >
                    Ver Coleção
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Trust Strip + Slide Controls */}
      <div className="relative z-10 border-t border-[#D4AF37]/15 bg-[#080808]/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-6 gap-y-2 text-xs text-[#F8F5EC]/75">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37]" />
              100% Fragrâncias Originais
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-[#D4AF37]" />
              Entregas em Luanda &amp; Províncias
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              MULTICAIXA Express · Kz
            </span>
          </div>

          {items.length > 1 && (
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                {items.map((item, i) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-label={`Ver banner ${i + 1}`}
                    className={`h-1 rounded-full transition-all cursor-pointer ${
                      i === index
                        ? "w-8 bg-[#D4AF37]"
                        : "w-2.5 bg-[#F8F5EC]/30 hover:bg-[#F8F5EC]/60"
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setIndex((prev) => (prev - 1 + items.length) % items.length)
                  }
                  aria-label="Banner anterior"
                  className="p-1.5 rounded-md border border-[#D4AF37]/30 text-[#F8F5EC]/80 hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIndex((prev) => (prev + 1) % items.length)}
                  aria-label="Próximo banner"
                  className="p-1.5 rounded-md border border-[#D4AF37]/30 text-[#F8F5EC]/80 hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
