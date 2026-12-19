"use client";

import React, { useState } from "react";
import Link from "next/link";

const CAPSULES = [
  {
    id: "oferta",
    label: "oferta para você",
    href: "/catalogo?promo=true",
    image:
      "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=200&q=80",
  },
  {
    id: "vendendo",
    label: "tá vendendo muito",
    href: "/catalogo?ordenar=bestseller",
    image:
      "https://images.unsplash.com/photo-1547887538-e3a2f32cb1cc?auto=format&fit=crop&w=200&q=80",
  },
  {
    id: "perfumaria",
    label: "perfumaria",
    href: "/catalogo",
    image:
      "https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&w=200&q=80",
  },
  {
    id: "presentear",
    label: "para presentear",
    href: "/#presentes",
    image:
      "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=200&q=80",
    defaultHighlighted: true,
  },
  {
    id: "leve-mais",
    label: "leve mais pague menos",
    href: "/catalogo?promo=true",
    image:
      "https://images.unsplash.com/photo-1563170351-be82bc888aa4?auto=format&fit=crop&w=200&q=80",
  },
];

export function ShortcutCapsules() {
  const [hovered, setHovered] = useState<string>("presentear");

  return (
    <section
      aria-label="Atalhos rápidos"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4"
    >
      <div className="flex items-center justify-start lg:justify-center gap-4 overflow-x-auto no-scrollbar py-4 px-2">
        {CAPSULES.map((cap) => {
          const isGlowing = hovered === cap.id;
          return (
            <Link
              key={cap.id}
              href={cap.href}
              onMouseEnter={() => setHovered(cap.id)}
              className={`group shrink-0 inline-flex items-center gap-3.5 pl-3 pr-6 py-2.5 rounded-full bg-white transition-all duration-300 ${
                isGlowing
                  ? "border border-[#D4AF37] shadow-[0_0_24px_rgba(212,175,55,0.42)] -translate-y-0.5"
                  : "border border-black/[0.06] shadow-[0_6px_22px_rgba(11,11,11,0.06)] hover:border-[#D4AF37]/70"
              }`}
            >
              <div className="w-12 h-12 rounded-full overflow-hidden bg-[#F8F5EC] shrink-0 flex items-center justify-center">
                <img
                  src={cap.image}
                  alt={cap.label}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
              </div>
              <span
                className={`text-sm font-medium leading-tight max-w-[125px] transition-colors ${
                  isGlowing
                    ? "text-[#856817] font-semibold"
                    : "text-[#0B0B0B] group-hover:text-[#856817]"
                }`}
              >
                {cap.label}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
