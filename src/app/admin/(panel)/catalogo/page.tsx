"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";

interface CatItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  isActive: boolean;
  _count: { products: number };
}

interface BrandItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  isActive: boolean;
  _count: { products: number };
}

export default function AdminCatalogPage() {
  const [categories, setCategories] = useState<CatItem[]>([]);
  const [brands, setBrands] = useState<BrandItem[]>([]);
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [brandName, setBrandName] = useState("");
  const [brandDesc, setBrandDesc] = useState("");
  const [feedback, setFeedback] = useState("");

  async function load() {
    const [cRes, bRes] = await Promise.all([
      fetch("/api/admin/categories"),
      fetch("/api/admin/brands"),
    ]);
    const [cData, bData] = await Promise.all([cRes.json(), bRes.json()]);
    setCategories(cData.categories || []);
    setBrands(bData.brands || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function addCategory(e: React.FormEvent) {
    e.preventDefault();
    setFeedback("");
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: catName, description: catDesc }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error || "Erro ao criar categoria.");
      return;
    }
    setCatName("");
    setCatDesc("");
    load();
  }

  async function addBrand(e: React.FormEvent) {
    e.preventDefault();
    setFeedback("");
    const res = await fetch("/api/admin/brands", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: brandName, description: brandDesc }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error || "Erro ao criar marca.");
      return;
    }
    setBrandName("");
    setBrandDesc("");
    load();
  }

  async function removeCategory(id: string) {
    setFeedback("");
    const res = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) setFeedback(data.error || "Erro ao remover.");
    else load();
  }

  async function removeBrand(id: string) {
    setFeedback("");
    const res = await fetch(`/api/admin/brands/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) setFeedback(data.error || "Erro ao remover.");
    else load();
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.25em] text-[#856817] font-semibold">
          Organização do Catálogo
        </p>
        <h1 className="font-display text-3xl font-semibold text-[#0B0B0B]">
          Categorias & Marcas
        </h1>
      </div>

      {feedback && (
        <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs">
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Categories */}
        <div className="bg-white border border-[#6B5F4F]/20 rounded-xl p-5 space-y-5 shadow-xs">
          <h2 className="font-display text-2xl font-semibold text-[#0B0B0B]">
            Categorias
          </h2>

          <form onSubmit={addCategory} className="space-y-3">
            <input
              required
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="Nome da categoria (ex.: Árabes, Kits Presente)"
              className="w-full px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 text-sm focus:border-[#D4AF37] focus:outline-none"
            />
            <div className="flex gap-2">
              <input
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                placeholder="Descrição breve (opcional)"
                className="flex-1 px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 text-sm focus:border-[#D4AF37] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#D4AF37] text-[#0B0B0B] text-xs font-semibold hover:bg-[#E6C766] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Adicionar
              </button>
            </div>
          </form>

          <div className="divide-y divide-[#6B5F4F]/15">
            {categories.map((c) => (
              <div
                key={c.id}
                className="py-3 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="font-medium text-sm text-[#0B0B0B]">{c.name}</p>
                  <p className="text-xs text-[#6B5F4F]">
                    {c._count.products} produtos · /{c.slug}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeCategory(c.id)}
                  className="p-2 rounded-lg bg-[#FAF8F5] text-[#6B5F4F] hover:bg-red-50 hover:text-red-700 cursor-pointer"
                  title="Remover categoria"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Brands */}
        <div className="bg-white border border-[#6B5F4F]/20 rounded-xl p-5 space-y-5 shadow-xs">
          <h2 className="font-display text-2xl font-semibold text-[#0B0B0B]">
            Marcas
          </h2>

          <form onSubmit={addBrand} className="space-y-3">
            <input
              required
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="Nome da marca (ex.: Giorgio Armani, Lattafa)"
              className="w-full px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 text-sm focus:border-[#D4AF37] focus:outline-none"
            />
            <div className="flex gap-2">
              <input
                value={brandDesc}
                onChange={(e) => setBrandDesc(e.target.value)}
                placeholder="Descrição breve (opcional)"
                className="flex-1 px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 text-sm focus:border-[#D4AF37] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#D4AF37] text-[#0B0B0B] text-xs font-semibold hover:bg-[#E6C766] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Adicionar
              </button>
            </div>
          </form>

          <div className="divide-y divide-[#6B5F4F]/15">
            {brands.map((b) => (
              <div
                key={b.id}
                className="py-3 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="font-medium text-sm text-[#0B0B0B]">{b.name}</p>
                  <p className="text-xs text-[#6B5F4F]">
                    {b._count.products} produtos · /{b.slug}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeBrand(b.id)}
                  className="p-2 rounded-lg bg-[#FAF8F5] text-[#6B5F4F] hover:bg-red-50 hover:text-red-700 cursor-pointer"
                  title="Remover marca"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
