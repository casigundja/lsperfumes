"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";

interface FilterOption {
  id: string;
  name: string;
  slug: string;
}

interface CatalogFiltersProps {
  categories: FilterOption[];
  brands: FilterOption[];
  initial: {
    q: string;
    categoria: string;
    marca: string;
    ordenar: string;
    disponivel: boolean;
    promo: boolean;
    maxPrice: string;
  };
}

export function CatalogFilters({
  categories,
  brands,
  initial,
}: CatalogFiltersProps) {
  const router = useRouter();
  const [q, setQ] = useState(initial.q);
  const [categoria, setCategoria] = useState(initial.categoria);
  const [marca, setMarca] = useState(initial.marca);
  const [ordenar, setOrdenar] = useState(initial.ordenar);
  const [disponivel, setDisponivel] = useState(initial.disponivel);
  const [promo, setPromo] = useState(initial.promo);
  const [maxPrice, setMaxPrice] = useState(initial.maxPrice);

  function applyFilters(overrides?: Partial<typeof initial>) {
    const state = {
      q,
      categoria,
      marca,
      ordenar,
      disponivel,
      promo,
      maxPrice,
      ...overrides,
    };

    const params = new URLSearchParams();
    if (state.q.trim()) params.set("q", state.q.trim());
    if (state.categoria) params.set("categoria", state.categoria);
    if (state.marca) params.set("marca", state.marca);
    if (state.ordenar && state.ordenar !== "featured") {
      params.set("ordenar", state.ordenar);
    }
    if (state.disponivel) params.set("disponivel", "true");
    if (state.promo) params.set("promo", "true");
    if (state.maxPrice) params.set("maxPrice", state.maxPrice);

    const qs = params.toString();
    router.push(qs ? `/catalogo?${qs}` : "/catalogo");
  }

  function resetAll() {
    setQ("");
    setCategoria("");
    setMarca("");
    setOrdenar("featured");
    setDisponivel(false);
    setPromo(false);
    setMaxPrice("");
    router.push("/catalogo");
  }

  const hasActive = Boolean(
    initial.q ||
      initial.categoria ||
      initial.marca ||
      initial.disponivel ||
      initial.promo ||
      initial.maxPrice
  );

  return (
    <div className="bg-white rounded-xl border border-[#6B5F4F]/15 p-5 space-y-4 shadow-sm">
      {/* Search + Sort Row */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          applyFilters();
        }}
        className="flex flex-col md:flex-row gap-3"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#6B5F4F] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Pesquisar perfume, marca ou notas olfativas..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#6B5F4F]/25 bg-[#F8F5EC]/60 text-sm focus:outline-none focus:border-[#D4AF37]"
          />
        </div>

        <select
          value={ordenar}
          onChange={(e) => {
            setOrdenar(e.target.value);
            applyFilters({ ordenar: e.target.value });
          }}
          aria-label="Ordenar produtos"
          className="px-3.5 py-2.5 rounded-lg border border-[#6B5F4F]/25 bg-[#F8F5EC]/60 text-sm focus:outline-none focus:border-[#D4AF37]"
        >
          <option value="featured">Destaques</option>
          <option value="newest">Mais recentes</option>
          <option value="bestseller">Mais vendidos</option>
          <option value="price_asc">Menor preço (Kz)</option>
          <option value="price_desc">Maior preço (Kz)</option>
        </select>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#0B0B0B] text-[#D4AF37] text-sm font-medium hover:bg-[#1a1a1a] transition-colors cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filtrar
        </button>
      </form>

      {/* Filter Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-[#6B5F4F]/10">
        <select
          value={categoria}
          onChange={(e) => {
            setCategoria(e.target.value);
            applyFilters({ categoria: e.target.value });
          }}
          aria-label="Filtrar por categoria"
          className="px-3 py-2 rounded-lg border border-[#6B5F4F]/25 text-sm bg-white focus:outline-none focus:border-[#D4AF37]"
        >
          <option value="">Todas as categorias</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={marca}
          onChange={(e) => {
            setMarca(e.target.value);
            applyFilters({ marca: e.target.value });
          }}
          aria-label="Filtrar por marca"
          className="px-3 py-2 rounded-lg border border-[#6B5F4F]/25 text-sm bg-white focus:outline-none focus:border-[#D4AF37]"
        >
          <option value="">Todas as marcas</option>
          {brands.map((b) => (
            <option key={b.id} value={b.slug}>
              {b.name}
            </option>
          ))}
        </select>

        <select
          value={maxPrice}
          onChange={(e) => {
            setMaxPrice(e.target.value);
            applyFilters({ maxPrice: e.target.value });
          }}
          aria-label="Filtrar por preço máximo"
          className="px-3 py-2 rounded-lg border border-[#6B5F4F]/25 text-sm bg-white focus:outline-none focus:border-[#D4AF37]"
        >
          <option value="">Qualquer preço (Kz)</option>
          <option value="85000">Até 85.000 Kz</option>
          <option value="120000">Até 120.000 Kz</option>
          <option value="180000">Até 180.000 Kz</option>
          <option value="300000">Até 300.000 Kz</option>
        </select>

        <div className="flex items-center gap-4 px-1">
          <label className="inline-flex items-center gap-2 text-sm text-[#0B0B0B] cursor-pointer">
            <input
              type="checkbox"
              checked={disponivel}
              onChange={(e) => {
                setDisponivel(e.target.checked);
                applyFilters({ disponivel: e.target.checked });
              }}
              className="accent-[#0B0B0B] w-4 h-4"
            />
            Em estoque
          </label>
          <label className="inline-flex items-center gap-2 text-sm text-[#0B0B0B] cursor-pointer">
            <input
              type="checkbox"
              checked={promo}
              onChange={(e) => {
                setPromo(e.target.checked);
                applyFilters({ promo: e.target.checked });
              }}
              className="accent-[#D4AF37] w-4 h-4"
            />
            Promoção
          </label>
        </div>
      </div>

      {hasActive && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B5F4F] hover:text-[#0B0B0B] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            Limpar filtros
          </button>
        </div>
      )}
    </div>
  );
}
