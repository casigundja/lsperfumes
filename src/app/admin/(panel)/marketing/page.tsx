"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2, Upload } from "lucide-react";
import { formatKz } from "@/lib/format";

interface BannerRow {
  id: string;
  title: string;
  subtitle: string | null;
  badge: string | null;
  imageUrl: string | null;
  ctaText: string;
  ctaLink: string;
  isActive: boolean;
}

interface ZoneRow {
  id: string;
  name: string;
  price: number;
  estimatedTime: string;
  isPickup: boolean;
  notes: string | null;
  isActive: boolean;
}

export default function AdminMarketingPage() {
  const [banners, setBanners] = useState<BannerRow[]>([]);
  const [zones, setZones] = useState<ZoneRow[]>([]);

  const [bTitle, setBTitle] = useState("");
  const [bSubtitle, setBSubtitle] = useState("");
  const [bBadge, setBBadge] = useState("Destaque LS Perfumes");
  const [bImage, setBImage] = useState("");
  const [bCtaText, setBCtaText] = useState("Explorar Catálogo");
  const [bCtaLink, setBCtaLink] = useState("/catalogo");

  const [zName, setZName] = useState("");
  const [zPrice, setZPrice] = useState("2500");
  const [zTime, setZTime] = useState("24h úteis");
  const [zNotes, setZNotes] = useState("");
  const [zPickup, setZPickup] = useState(false);

  async function load() {
    const [bRes, zRes] = await Promise.all([
      fetch("/api/admin/banners"),
      fetch("/api/admin/delivery-zones"),
    ]);
    const [bData, zData] = await Promise.all([bRes.json(), zRes.json()]);
    setBanners(bData.banners || []);
    setZones(zData.zones || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function uploadBannerImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.url) setBImage(data.url);
    e.target.value = "";
  }

  async function addBanner(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/banners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: bTitle,
        subtitle: bSubtitle,
        badge: bBadge,
        imageUrl: bImage || null,
        ctaText: bCtaText,
        ctaLink: bCtaLink,
      }),
    });
    if (res.ok) {
      setBTitle("");
      setBSubtitle("");
      setBImage("");
      load();
    }
  }

  async function addZone(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/delivery-zones", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: zName,
        price: Number(zPrice),
        estimatedTime: zTime,
        notes: zNotes,
        isPickup: zPickup,
      }),
    });
    if (res.ok) {
      setZName("");
      setZNotes("");
      load();
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.25em] text-[#856817] font-semibold">
          Conteúdo & Logística
        </p>
        <h1 className="font-display text-3xl font-semibold text-[#0B0B0B]">
          Banners da Página Inicial & Zonas de Entrega
        </h1>
      </div>

      {/* Banners */}
      <div className="bg-white border border-[#6B5F4F]/20 rounded-xl p-5 space-y-5 shadow-xs">
        <h2 className="font-display text-2xl font-semibold text-[#0B0B0B]">
          Banners Promocionais
        </h2>

        <form onSubmit={addBanner} className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
          <input
            required
            value={bTitle}
            onChange={(e) => setBTitle(e.target.value)}
            placeholder="Título principal do banner *"
            className="px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 focus:border-[#D4AF37] focus:outline-none"
          />
          <input
            value={bBadge}
            onChange={(e) => setBBadge(e.target.value)}
            placeholder="Etiqueta superior (ex.: Nova Coleção)"
            className="px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 focus:border-[#D4AF37] focus:outline-none"
          />
          <input
            value={bSubtitle}
            onChange={(e) => setBSubtitle(e.target.value)}
            placeholder="Subtítulo descritivo"
            className="md:col-span-2 px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 focus:border-[#D4AF37] focus:outline-none"
          />
          <input
            value={bCtaText}
            onChange={(e) => setBCtaText(e.target.value)}
            placeholder="Texto do botão"
            className="px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 focus:border-[#D4AF37] focus:outline-none"
          />
          <input
            value={bCtaLink}
            onChange={(e) => setBCtaLink(e.target.value)}
            placeholder="Link do botão (ex.: /catalogo?promo=true)"
            className="px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 focus:border-[#D4AF37] focus:outline-none"
          />
          <div className="md:col-span-2 flex flex-wrap gap-2">
            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-[#D4AF37] text-xs font-medium text-[#0B0B0B] hover:bg-[#D4AF37]/15 cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-[#856817]" />
              Enviar Imagem
              <input
                type="file"
                accept="image/*"
                onChange={uploadBannerImage}
                className="hidden"
              />
            </label>
            <input
              value={bImage}
              onChange={(e) => setBImage(e.target.value)}
              placeholder="Ou URL da imagem do banner"
              className="flex-1 px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 text-xs focus:border-[#D4AF37] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#D4AF37] text-[#0B0B0B] text-xs font-semibold hover:bg-[#E6C766] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Criar Banner
            </button>
          </div>
        </form>

        <div className="divide-y divide-[#6B5F4F]/15">
          {banners.map((b) => (
            <div
              key={b.id}
              className="py-3 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3">
                {b.imageUrl && (
                  <img
                    src={b.imageUrl}
                    alt={b.title}
                    className="w-16 h-12 rounded object-cover bg-[#0B0B0B]"
                  />
                )}
                <div>
                  <p className="font-medium text-sm text-[#0B0B0B]">{b.title}</p>
                  <p className="text-xs text-[#6B5F4F]">
                    {b.ctaText} → {b.ctaLink}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/admin/banners/${b.id}`, {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ isActive: !b.isActive }),
                    });
                    load();
                  }}
                  className={`text-xs font-semibold cursor-pointer ${
                    b.isActive ? "text-emerald-700" : "text-slate-400"
                  }`}
                >
                  {b.isActive ? "Ativo" : "Inativo"}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/admin/banners/${b.id}`, { method: "DELETE" });
                    load();
                  }}
                  className="p-2 rounded-lg bg-[#FAF8F5] text-[#6B5F4F] hover:bg-red-50 hover:text-red-700 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Delivery Zones */}
      <div className="bg-white border border-[#6B5F4F]/20 rounded-xl p-5 space-y-5 shadow-xs">
        <h2 className="font-display text-2xl font-semibold text-[#0B0B0B]">
          Zonas e Custos de Entrega (Angola)
        </h2>

        <form onSubmit={addZone} className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
          <input
            required
            value={zName}
            onChange={(e) => setZName(e.target.value)}
            placeholder="Zona (ex.: Benguela, Lobito)"
            className="md:col-span-2 px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 focus:border-[#D4AF37] focus:outline-none"
          />
          <input
            type="number"
            min={0}
            required
            value={zPrice}
            onChange={(e) => setZPrice(e.target.value)}
            placeholder="Taxa em Kz"
            className="px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 focus:border-[#D4AF37] focus:outline-none"
          />
          <input
            required
            value={zTime}
            onChange={(e) => setZTime(e.target.value)}
            placeholder="Prazo estimado (ex.: 24h a 48h)"
            className="px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 focus:border-[#D4AF37] focus:outline-none"
          />
          <input
            value={zNotes}
            onChange={(e) => setZNotes(e.target.value)}
            placeholder="Observação (opcional)"
            className="px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 focus:border-[#D4AF37] focus:outline-none"
          />
          <div className="flex items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 text-xs text-[#0B0B0B] cursor-pointer">
              <input
                type="checkbox"
                checked={zPickup}
                onChange={(e) => setZPickup(e.target.checked)}
                className="accent-[#0B0B0B]"
              />
              Levantamento
            </label>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#D4AF37] text-[#0B0B0B] text-xs font-semibold hover:bg-[#E6C766] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Adicionar Zona
            </button>
          </div>
        </form>

        <div className="divide-y divide-[#6B5F4F]/15">
          {zones.map((z) => (
            <div
              key={z.id}
              className="py-3 flex items-center justify-between gap-4 text-sm"
            >
              <div>
                <p className="font-medium text-[#0B0B0B]">{z.name}</p>
                <p className="text-xs text-[#6B5F4F]">
                  {z.estimatedTime} · {z.price === 0 ? "Grátis" : formatKz(z.price)}
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await fetch(`/api/admin/delivery-zones/${z.id}`, {
                    method: "DELETE",
                  });
                  load();
                }}
                className="p-2 rounded-lg bg-[#FAF8F5] text-[#6B5F4F] hover:bg-red-50 hover:text-red-700 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
