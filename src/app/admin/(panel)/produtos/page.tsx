"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Star,
  Upload,
  X,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { formatKz } from "@/lib/format";

interface OptionItem {
  id: string;
  name: string;
}

interface VariantDraft {
  volume: string;
  sku: string;
  price: string;
  promoPrice: string;
  stock: string;
}

interface ProductItem {
  id: string;
  name: string;
  slug: string;
  sku: string;
  description: string;
  olfactoryNotes: string | null;
  volume: string;
  concentration: string | null;
  price: number;
  promoPrice: number | null;
  stock: number;
  minStock: number;
  images: string[];
  featured: boolean;
  isNew: boolean;
  isBestseller: boolean;
  isActive: boolean;
  categoryId: string;
  brandId: string;
  category: OptionItem;
  brand: OptionItem;
  variants?: Array<{
    id: string;
    volume: string;
    sku: string;
    price: number;
    promoPrice: number | null;
    stock: number;
  }>;
}

const EMPTY_FORM = {
  name: "",
  sku: "",
  description: "",
  olfactoryNotes: "",
  volume: "100 ml",
  concentration: "Eau de Parfum",
  price: "",
  promoPrice: "",
  stock: "10",
  minStock: "3",
  categoryId: "",
  brandId: "",
  images: [] as string[],
  imageUrlInput: "",
  variants: [] as VariantDraft[],
  featured: false,
  isNew: true,
  isBestseller: false,
  isActive: true,
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [categories, setCategories] = useState<OptionItem[]>([]);
  const [brands, setBrands] = useState<OptionItem[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [pRes, cRes, bRes] = await Promise.all([
        fetch(`/api/admin/products${query ? `?q=${encodeURIComponent(query)}` : ""}`),
        fetch("/api/admin/categories"),
        fetch("/api/admin/brands"),
      ]);
      const [pData, cData, bData] = await Promise.all([
        pRes.json(),
        cRes.json(),
        bRes.json(),
      ]);
      setProducts(pData.products || []);
      setCategories(cData.categories || []);
      setBrands(bData.brands || []);
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function openCreate() {
    setEditingId(null);
    setError("");
    setForm({
      ...EMPTY_FORM,
      categoryId: categories[0]?.id || "",
      brandId: brands[0]?.id || "",
    });
    setModalOpen(true);
  }

  function openEdit(p: ProductItem) {
    setEditingId(p.id);
    setError("");
    setForm({
      name: p.name,
      sku: p.sku,
      description: p.description,
      olfactoryNotes: p.olfactoryNotes || "",
      volume: p.volume,
      concentration: p.concentration || "Eau de Parfum",
      price: String(p.price),
      promoPrice: p.promoPrice ? String(p.promoPrice) : "",
      stock: String(p.stock),
      minStock: String(p.minStock),
      categoryId: p.categoryId,
      brandId: p.brandId,
      images: p.images || [],
      imageUrlInput: "",
      variants: (p.variants || []).map((v) => ({
        volume: v.volume,
        sku: v.sku,
        price: String(v.price),
        promoPrice: v.promoPrice ? String(v.promoPrice) : "",
        stock: String(v.stock),
      })),
      featured: p.featured,
      isNew: p.isNew,
      isBestseller: p.isBestseller,
      isActive: p.isActive,
    });
    setModalOpen(true);
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erro no upload.");
        return;
      }
      setForm((prev) => ({ ...prev, images: [...prev.images, data.url] }));
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  function addImageUrl() {
    const url = form.imageUrlInput.trim();
    if (!url) return;
    setForm((prev) => ({
      ...prev,
      images: [...prev.images, url],
      imageUrlInput: "",
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        name: form.name,
        sku: form.sku,
        description: form.description,
        olfactoryNotes: form.olfactoryNotes || null,
        volume: form.volume,
        concentration: form.concentration || null,
        price: Number(form.price),
        promoPrice: form.promoPrice ? Number(form.promoPrice) : null,
        ...(editingId ? {} : { stock: Number(form.stock) }),
        minStock: Number(form.minStock),
        categoryId: form.categoryId,
        brandId: form.brandId,
        images: form.images,
        variants: form.variants
          .filter((v) => v.volume.trim() && v.sku.trim() && Number(v.price) > 0)
          .map((v) => ({
            volume: v.volume.trim(),
            sku: v.sku.trim().toUpperCase(),
            price: Number(v.price),
            promoPrice: v.promoPrice ? Number(v.promoPrice) : null,
            stock: Number(v.stock || 0),
          })),
        featured: form.featured,
        isNew: form.isNew,
        isBestseller: form.isBestseller,
        isActive: form.isActive,
      };

      const res = await fetch(
        editingId ? `/api/admin/products/${editingId}` : "/api/admin/products",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erro ao guardar perfume.");
        return;
      }
      setModalOpen(false);
      loadData();
    } finally {
      setSaving(false);
    }
  }

  async function toggleField(p: ProductItem, field: "isActive" | "featured") {
    await fetch(`/api/admin/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: !p[field] }),
    });
    loadData();
  }

  async function handleDelete(p: ProductItem) {
    if (
      !confirm(
        `Arquivar o perfume "${p.name}"? O histórico de vendas será preservado.`
      )
    )
      return;
    await fetch(`/api/admin/products/${p.id}`, { method: "DELETE" });
    loadData();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-[#856817] font-semibold">
            Catálogo
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#0B0B0B]">
            Gestão de Produtos
          </h1>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#D4AF37] text-[#0B0B0B] text-sm font-semibold hover:bg-[#E6C766] cursor-pointer shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Novo Perfume
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-[#6B5F4F] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Pesquisar por nome, marca ou SKU..."
          className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-[#6B5F4F]/25 text-sm text-[#0B0B0B] placeholder:text-[#6B5F4F]/60 focus:outline-none focus:border-[#D4AF37]"
        />
      </div>

      {/* Table */}
      <div className="bg-white border border-[#6B5F4F]/20 rounded-xl overflow-x-auto shadow-xs">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#6B5F4F]/15 bg-[#FAF8F5] text-xs uppercase tracking-wider text-[#6B5F4F]">
            <tr>
              <th className="py-3.5 px-4">Perfume</th>
              <th className="py-3.5 px-4">Categoria</th>
              <th className="py-3.5 px-4">Preço (Kz)</th>
              <th className="py-3.5 px-4">Estoque</th>
              <th className="py-3.5 px-4">Estado</th>
              <th className="py-3.5 px-4 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#6B5F4F]/15">
            {loading ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-[#6B5F4F]">
                  A carregar perfumes...
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-[#6B5F4F]">
                  Nenhum perfume encontrado.
                </td>
              </tr>
            ) : (
              products.map((p) => (
                <tr key={p.id} className="hover:bg-[#FAF8F5]">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={
                          p.images[0] ||
                          "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=200&q=60"
                        }
                        alt={p.name}
                        className="w-11 h-12 rounded-lg object-cover bg-[#0B0B0B] shrink-0"
                      />
                      <div>
                        <p className="font-medium text-[#0B0B0B]">
                          {p.brand.name} · {p.name}
                        </p>
                        <p className="text-xs text-[#6B5F4F]">
                          {p.sku} · {p.volume}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#6B5F4F]">
                    {p.category.name}
                  </td>
                  <td className="py-3.5 px-4">
                    {p.promoPrice ? (
                      <div>
                        <p className="font-semibold text-[#856817]">
                          {formatKz(p.promoPrice)}
                        </p>
                        <p className="text-xs line-through text-[#6B5F4F]">
                          {formatKz(p.price)}
                        </p>
                      </div>
                    ) : (
                      <span className="font-semibold text-[#0B0B0B]">
                        {formatKz(p.price)}
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`text-xs font-semibold tabular-nums ${
                        p.stock === 0
                          ? "text-rose-600"
                          : p.stock <= p.minStock
                          ? "text-amber-700"
                          : "text-emerald-700"
                      }`}
                    >
                      {p.stock} un.
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => toggleField(p, "isActive")}
                        title={p.isActive ? "Desativar" : "Ativar"}
                        className={`inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer transition-opacity hover:opacity-75 ${
                          p.isActive ? "text-emerald-700" : "text-slate-400"
                        }`}
                      >
                        {p.isActive ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5" />
                        )}
                        {p.isActive ? "Ativo" : "Inativo"}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleField(p, "featured")}
                        title="Destaque na loja"
                        className={`p-1 cursor-pointer transition-colors ${
                          p.featured
                            ? "text-[#856817]"
                            : "text-slate-300 hover:text-[#856817]"
                        }`}
                      >
                        <Star className="w-3.5 h-3.5 fill-current" />
                      </button>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="p-2 rounded-lg bg-[#FAF8F5] text-[#0B0B0B] hover:bg-[#D4AF37]/25 cursor-pointer"
                        title="Editar"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p)}
                        className="p-2 rounded-lg bg-[#FAF8F5] text-[#6B5F4F] hover:bg-red-50 hover:text-red-700 cursor-pointer"
                        title="Arquivar produto"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Create / Edit */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-[#6B5F4F]/25 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#6B5F4F]/15 pb-3">
              <h2 className="font-display text-2xl font-semibold text-[#0B0B0B]">
                {editingId ? "Editar Perfume" : "Cadastrar Novo Perfume"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-[#6B5F4F] hover:text-[#0B0B0B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#6B5F4F] font-medium mb-1">
                    Nome do Perfume *
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6B5F4F] font-medium mb-1">
                    SKU (Código Interno) *
                  </label>
                  <input
                    required
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    placeholder="LS-DIOR-010"
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#6B5F4F] font-medium mb-1">
                    Marca *
                  </label>
                  <select
                    required
                    value={form.brandId}
                    onChange={(e) => setForm({ ...form, brandId: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 focus:border-[#D4AF37] focus:outline-none"
                  >
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#6B5F4F] font-medium mb-1">
                    Categoria *
                  </label>
                  <select
                    required
                    value={form.categoryId}
                    onChange={(e) =>
                      setForm({ ...form, categoryId: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 focus:border-[#D4AF37] focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-[#6B5F4F] font-medium mb-1">
                    Volume *
                  </label>
                  <input
                    required
                    value={form.volume}
                    onChange={(e) => setForm({ ...form, volume: e.target.value })}
                    placeholder="100 ml"
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6B5F4F] font-medium mb-1">
                    Concentração
                  </label>
                  <input
                    value={form.concentration}
                    onChange={(e) =>
                      setForm({ ...form, concentration: e.target.value })
                    }
                    placeholder="Eau de Parfum"
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#6B5F4F] font-medium mb-1">
                    Preço (Kz) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="85000"
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6B5F4F] font-medium mb-1">
                    Preço Promocional (Kz — opcional)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={form.promoPrice}
                    onChange={(e) =>
                      setForm({ ...form, promoPrice: e.target.value })
                    }
                    placeholder="75000"
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>

                {!editingId && (
                  <div>
                    <label className="block text-xs text-[#6B5F4F] font-medium mb-1">
                      Estoque Inicial
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={form.stock}
                      onChange={(e) =>
                        setForm({ ...form, stock: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs text-[#6B5F4F] font-medium mb-1">
                    Alerta de Estoque Mínimo
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.minStock}
                    onChange={(e) =>
                      setForm({ ...form, minStock: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#6B5F4F] font-medium mb-1">
                  Descrição *
                </label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-[#6B5F4F] font-medium mb-1">
                  Notas Olfativas (Topo, Coração, Fundo)
                </label>
                <input
                  value={form.olfactoryNotes}
                  onChange={(e) =>
                    setForm({ ...form, olfactoryNotes: e.target.value })
                  }
                  placeholder="Topo: Bergamota | Coração: Lavanda | Fundo: Baunilha, Âmbar"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              {/* Images */}
              <div className="space-y-2">
                <label className="block text-xs text-[#6B5F4F] font-medium">
                  Fotografias do Produto
                </label>
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-[#D4AF37] text-xs font-medium text-[#0B0B0B] hover:bg-[#D4AF37]/15 cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-[#856817]" />
                    {uploading ? "A enviar..." : "Carregar Imagem"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                  <div className="flex flex-1 gap-2">
                    <input
                      value={form.imageUrlInput}
                      onChange={(e) =>
                        setForm({ ...form, imageUrlInput: e.target.value })
                      }
                      placeholder="Ou cole a URL da imagem..."
                      className="flex-1 px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 text-xs focus:border-[#D4AF37] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={addImageUrl}
                      className="px-3 py-2 rounded-lg bg-[#FAF8F5] border border-[#6B5F4F]/25 text-xs font-medium hover:bg-[#EFE9DA] cursor-pointer"
                    >
                      Adicionar
                    </button>
                  </div>
                </div>
                {form.images.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {form.images.map((url, idx) => (
                      <div
                        key={`${url}-${idx}`}
                        className="relative w-16 h-20 rounded-lg overflow-hidden border border-[#6B5F4F]/25"
                      >
                        <img
                          src={url}
                          alt="Preview"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              images: prev.images.filter((_, i) => i !== idx),
                            }))
                          }
                          className="absolute top-0.5 right-0.5 p-0.5 rounded bg-black/80 text-white cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Volume Variants */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-[#856817]">
                    Variações de Volume (ex.: 50 ml, 100 ml, 200 ml)
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        variants: [
                          ...prev.variants,
                          {
                            volume: "50 ml",
                            sku: `${prev.sku || "LS"}-50`,
                            price: prev.price || "65000",
                            promoPrice: "",
                            stock: "5",
                          },
                        ],
                      }))
                    }
                    className="text-xs font-semibold text-[#856817] hover:underline cursor-pointer"
                  >
                    + Adicionar volume
                  </button>
                </div>

                {form.variants.map((v, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-2 sm:grid-cols-6 gap-2 items-center bg-slate-50 p-2.5 rounded-xl"
                  >
                    <input
                      value={v.volume}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          variants: prev.variants.map((row, i) =>
                            i === idx ? { ...row, volume: e.target.value } : row
                          ),
                        }))
                      }
                      placeholder="50 ml"
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs"
                    />
                    <input
                      value={v.sku}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          variants: prev.variants.map((row, i) =>
                            i === idx ? { ...row, sku: e.target.value } : row
                          ),
                        }))
                      }
                      placeholder="SKU"
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs"
                    />
                    <input
                      type="number"
                      value={v.price}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          variants: prev.variants.map((row, i) =>
                            i === idx ? { ...row, price: e.target.value } : row
                          ),
                        }))
                      }
                      placeholder="Preço Kz"
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs"
                    />
                    <input
                      type="number"
                      value={v.promoPrice}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          variants: prev.variants.map((row, i) =>
                            i === idx
                              ? { ...row, promoPrice: e.target.value }
                              : row
                          ),
                        }))
                      }
                      placeholder="Promo Kz"
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs"
                    />
                    <input
                      type="number"
                      value={v.stock}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          variants: prev.variants.map((row, i) =>
                            i === idx ? { ...row, stock: e.target.value } : row
                          ),
                        }))
                      }
                      placeholder="Estoque"
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          variants: prev.variants.filter((_, i) => i !== idx),
                        }))
                      }
                      className="text-xs text-rose-600 hover:underline cursor-pointer"
                    >
                      Remover
                    </button>
                  </div>
                ))}
              </div>

              {/* Flags */}
              <div className="flex flex-wrap gap-5 pt-2">
                {[
                  ["isActive", "Produto ativo na loja"],
                  ["featured", "Destaque"],
                  ["isNew", "Novidade"],
                  ["isBestseller", "Mais vendido"],
                ].map(([key, label]) => (
                  <label
                    key={key}
                    className="inline-flex items-center gap-2 text-xs text-[#0B0B0B] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(form[key as keyof typeof form])}
                      onChange={(e) =>
                        setForm({ ...form, [key]: e.target.checked })
                      }
                      className="accent-[#0B0B0B]"
                    />
                    {label}
                  </label>
                ))}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#6B5F4F]/15">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#6B5F4F]/25 text-xs font-medium text-[#0B0B0B] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-[#D4AF37] text-[#0B0B0B] text-xs font-semibold hover:bg-[#E6C766] cursor-pointer disabled:opacity-60"
                >
                  {saving ? "A guardar..." : "Guardar Perfume"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
