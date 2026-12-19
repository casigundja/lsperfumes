"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  Menu,
  X,
  Search,
  User,
  ShoppingBag,
  Heart,
  MapPin,
  ChevronDown,
  TrendingUp,
  ArrowRight,
  Store,
  BadgePercent,
  Check,
} from "lucide-react";
import { LSLogo } from "@/components/LSLogo";
import { buildWhatsAppUrl, formatKz } from "@/lib/format";
import { useCart } from "@/components/store/CartContext";

interface StoreHeaderProps {
  whatsappNumber: string;
}

interface SearchProduct {
  id: string;
  name: string;
  slug: string;
  volume: string;
  price: number;
  promoPrice: number | null;
  images: string[];
  brand: { name: string };
}

interface SearchResults {
  products: SearchProduct[];
  brands: Array<{ id: string; name: string; slug: string }>;
  categories: Array<{ id: string; name: string; slug: string }>;
}

const TRENDING_SEARCHES = [
  "Dior Sauvage",
  "Bleu de Chanel",
  "Creed Aventus",
  "Tom Ford Oud",
  "Good Girl",
  "1 Million",
];

const DELIVERY_REGIONS = [
  "Luanda — Talatona",
  "Luanda — Centro / Maianga",
  "Luanda — Kilamba / Benfica",
  "Levantamento em Loja",
  "Outras Províncias",
];

const MEGA_MENU_CONFIG: Record<
  string,
  {
    title: string;
    subtitle: string;
    promoTitle: string;
    promoDesc: string;
    promoHref: string;
    promoImg: string;
    links: Array<{ label: string; href: string }>;
  }
> = {
  perfumaria: {
    title: "Toda a Perfumaria",
    subtitle: "Fragrâncias 100% originais selecionadas para Angola",
    promoTitle: "Mais Vendidos em Angola",
    promoDesc: "Conheça os perfumes favoritos dos nossos clientes em Luanda.",
    promoHref: "/catalogo?ordenar=bestseller",
    promoImg:
      "https://images.unsplash.com/photo-1595425970377-c9703cf48b6d?auto=format&fit=crop&w=600&q=80",
    links: [
      { label: "Todos os Perfumes", href: "/catalogo" },
      { label: "Masculino", href: "/catalogo?categoria=masculino" },
      { label: "Feminino", href: "/catalogo?categoria=feminino" },
      { label: "Unissexo", href: "/catalogo?categoria=unissexo" },
      { label: "Nicho & Luxo", href: "/catalogo?categoria=nicho-e-luxo" },
      { label: "Disponíveis em Estoque", href: "/catalogo?disponivel=true" },
    ],
  },
  masculino: {
    title: "Perfumaria Masculina",
    subtitle: "Amadeirados, aromáticos e especiados de alta projeção",
    promoTitle: "Dior Sauvage EDP",
    promoDesc: "Disponível em 60 ml, 100 ml e 200 ml com condição especial.",
    promoHref: "/perfume/dior-sauvage-edp",
    promoImg:
      "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=600&q=80",
    links: [
      { label: "Ver todos Masculinos", href: "/catalogo?categoria=masculino" },
      { label: "Dior", href: "/catalogo?marca=dior" },
      { label: "Chanel", href: "/catalogo?marca=chanel" },
      { label: "Paco Rabanne", href: "/catalogo?marca=paco-rabanne" },
      { label: "Jean Paul Gaultier", href: "/catalogo?marca=jean-paul-gaultier" },
    ],
  },
  feminino: {
    title: "Perfumaria Feminina",
    subtitle: "Florais elegantes, orientais envolventes e baunilha",
    promoTitle: "Coco Mademoiselle",
    promoDesc: "Elegância parisiense com entrega rápida em Luanda.",
    promoHref: "/perfume/chanel-coco-mademoiselle",
    promoImg:
      "https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&w=600&q=80",
    links: [
      { label: "Ver todos Femininos", href: "/catalogo?categoria=feminino" },
      { label: "Chanel", href: "/catalogo?marca=chanel" },
      { label: "Yves Saint Laurent", href: "/catalogo?marca=yves-saint-laurent" },
      { label: "Carolina Herrera", href: "/catalogo?marca=carolina-herrera" },
      { label: "Dior", href: "/catalogo?marca=dior" },
    ],
  },
  nicho: {
    title: "Nicho & Alta Perfumaria",
    subtitle: "Criações exclusivas de alta concentração e raridade",
    promoTitle: "Creed & Tom Ford",
    promoDesc: "Oud Wood, Aventus e assinaturas olfativas inconfundíveis.",
    promoHref: "/catalogo?categoria=nicho-e-luxo",
    promoImg:
      "https://images.unsplash.com/photo-1547887538-e3a2f32cb1cc?auto=format&fit=crop&w=600&q=80",
    links: [
      { label: "Ver Nicho & Luxo", href: "/catalogo?categoria=nicho-e-luxo" },
      { label: "Creed", href: "/catalogo?marca=creed" },
      { label: "Tom Ford", href: "/catalogo?marca=tom-ford" },
      { label: "Unissexo", href: "/catalogo?categoria=unissexo" },
    ],
  },
};

const PILL_NAV_LINKS = [
  { href: "/catalogo?promo=true", label: "ofertas", featuredPill: true },
  { href: "/catalogo?ordenar=bestseller", label: "mais vendidos" },
  { href: "/catalogo", label: "perfumaria", megaKey: "perfumaria" },
  { href: "/catalogo?categoria=masculino", label: "masculino", megaKey: "masculino" },
  { href: "/catalogo?categoria=feminino", label: "feminino", megaKey: "feminino" },
  { href: "/catalogo?categoria=unissexo", label: "unissexo" },
  { href: "/catalogo?categoria=nicho-e-luxo", label: "nicho & luxo", megaKey: "nicho" },
  { href: "/#presentes", label: "presentes" },
  { href: "/catalogo?ordenar=newest", label: "lançamentos" },
  { href: "/sobre#entregas", label: "entregas" },
  { href: "/sobre", label: "marcas" },
];

export function StoreHeader({ whatsappNumber }: StoreHeaderProps) {
  const [couponBarVisible, setCouponBarVisible] = useState(true);
  const [couponCopied, setCouponCopied] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchResults | null>(null);
  const [searching, setSearching] = useState(false);
  const [activeMega, setActiveMega] = useState<string | null>(null);
  const [regionOpen, setRegionOpen] = useState(false);
  const [selectedRegion, setSelectedRegion] = useState("informe sua zona");
  const [favCount, setFavCount] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  const searchBoxRef = useRef<HTMLDivElement | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { totalItems, setIsOpen } = useCart();

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 36);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    try {
      const savedRegion = localStorage.getItem("lsperfumes_region_v1");
      if (savedRegion) setSelectedRegion(savedRegion);
    } catch {
      // ignore
    }

    function syncFavs() {
      try {
        const raw = localStorage.getItem("lsperfumes_favs_v1");
        const arr = raw ? JSON.parse(raw) : [];
        setFavCount(Array.isArray(arr) ? arr.length : 0);
      } catch {
        setFavCount(0);
      }
    }
    syncFavs();
    window.addEventListener("ls-favs-updated", syncFavs);
    return () => window.removeEventListener("ls-favs-updated", syncFavs);
  }, []);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(e.target as Node)
      ) {
        setSearchFocused(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSearchResults(null);
      setSearching(false);
      return;
    }

    const handle = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`);
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data);
        }
      } finally {
        setSearching(false);
      }
    }, 220);

    return () => clearTimeout(handle);
  }, [query]);

  const waUrl = buildWhatsAppUrl(
    whatsappNumber,
    "Olá, LS Perfumes! Gostaria de receber atendimento para escolher um perfume."
  );

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    setSearchFocused(false);
    setMobileOpen(false);
    router.push(q ? `/catalogo?q=${encodeURIComponent(q)}` : "/catalogo");
  }

  function pickRegion(region: string) {
    setSelectedRegion(region);
    setRegionOpen(false);
    try {
      localStorage.setItem("lsperfumes_region_v1", region);
    } catch {
      // ignore
    }
  }

  function copyCoupon() {
    navigator.clipboard?.writeText("BEMVINDO10").catch(() => {});
    setCouponCopied(true);
    setTimeout(() => setCouponCopied(false), 2200);
  }

  const megaData = activeMega ? MEGA_MENU_CONFIG[activeMega] : null;

  return (
    <header
      onMouseLeave={() => setActiveMega(null)}
      className="sticky top-0 z-40"
    >
      {/* 1. Top Dismissible Centered Coupon Pill Bar (idêntico ao Print 1 da Natura em cores LS) */}
      {couponBarVisible && (
        <div className="bg-white border-b border-black/[0.06] py-2 px-4">
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-3 relative">
            <div className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 px-4 sm:px-6 py-1.5 rounded-full bg-[#F8F5EC] border border-[#D4AF37]/30 text-xs">
              <span className="font-medium text-[#0B0B0B]">cupom para você</span>
              <span className="hidden sm:inline h-3.5 w-px bg-[#D4AF37]" />
              <span className="text-[#856817] font-bold tracking-wide">
                use BEMVINDO10
              </span>
              <span className="hidden md:inline text-[#0B0B0B]/80">
                10% off de desconto no site*
              </span>
              <button
                type="button"
                onClick={copyCoupon}
                className="px-3.5 py-0.5 rounded-full border border-[#D4AF37] bg-white text-[11px] font-semibold text-[#0B0B0B] hover:bg-[#D4AF37] transition-colors cursor-pointer inline-flex items-center gap-1"
              >
                {couponCopied ? (
                  <>
                    <Check className="w-3 h-3" /> copiado
                  </>
                ) : (
                  "conferir"
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setCouponBarVisible(false)}
              aria-label="Fechar aviso de cupom"
              className="hidden sm:flex w-7 h-7 rounded-full bg-[#F8F5EC] hover:bg-[#EFE9DA] text-[#6B5F4F] items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Top Utility Links on Pure White + Floating Pills Over Hero (idêntico ao print) */}
      <div
        className={`transition-colors duration-300 ${
          isHome && !scrolled
            ? "bg-transparent"
            : "bg-white/95 backdrop-blur-md shadow-[0_4px_20px_rgba(11,11,11,0.06)]"
        }`}
      >
        {/* 2. Pure White Slim Lowercase Utility Links Row (com meia-altura atrás da pílula principal) */}
        <div
          className={`hidden lg:block transition-colors duration-300 ${
            isHome && !scrolled ? "bg-white pb-8" : "bg-white pb-1.5"
          }`}
        >
          <div className="max-w-[1380px] mx-auto px-6 pt-2 flex items-center gap-6 text-[12px] font-medium text-[#0B0B0B]/85">
            <Link href="/sobre" className="hover:text-[#856817] inline-flex items-center gap-1">
              ls perfumes <ChevronDown className="w-3 h-3 opacity-60" />
            </Link>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#856817] inline-flex items-center gap-1"
            >
              atendimento <ChevronDown className="w-3 h-3 opacity-60" />
            </a>
            <Link href="/sobre#entregas" className="hover:text-[#856817]">
              entregas angola
            </Link>
            <Link href="/catalogo?promo=true" className="hover:text-[#856817]">
              cupons &amp; ofertas
            </Link>
            <Link href="/sobre#politicas" className="hover:text-[#856817]">
              trocas e garantia
            </Link>
            <Link
              href="/sobre"
              className="hover:text-[#856817] inline-flex items-center gap-1.5"
            >
              <Store className="w-3.5 h-3.5 text-[#856817]" />
              encontre a ls em luanda
            </Link>
          </div>
        </div>

        <div
          className={`max-w-[1380px] mx-auto px-3 sm:px-6 space-y-2.5 pb-3 ${
            isHome && !scrolled ? "lg:-mt-7" : "pt-2 lg:pt-1"
          }`}
        >
          {/* 3. Floating White Rounded-Full Main Pill Bar (straddles white & Hero image) */}
          <div className="bg-white rounded-full shadow-[0_8px_30px_rgba(11,11,11,0.10)] border border-black/[0.06] px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3 lg:gap-6">
            {/* Mobile Menu */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Abrir menu"
              className="lg:hidden p-1.5 rounded-full text-[#0B0B0B] hover:bg-[#F8F5EC]"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            {/* Logo */}
            <Link href="/" className="shrink-0 focus:outline-none">
              <LSLogo variant="horizontal" theme="light" />
            </Link>

            {/* Large Pill Search Bar + Solid Gold Circular Search Button */}
            <div ref={searchBoxRef} className="hidden lg:block flex-1 max-w-2xl relative">
              <form onSubmit={handleSearch} className="relative flex items-center">
                <input
                  type="text"
                  value={query}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="o que está buscando hoje?"
                  className="w-full pl-5 pr-14 py-2.5 rounded-full bg-[#F3F1EC] text-sm text-[#0B0B0B] placeholder:text-[#6B5F4F]/80 focus:outline-none focus:bg-[#EFECE4] focus:ring-2 focus:ring-[#D4AF37]/35 transition-all"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setSearchResults(null);
                    }}
                    aria-label="Limpar"
                    className="absolute right-13 p-1 text-[#6B5F4F] hover:text-[#0B0B0B] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="submit"
                  aria-label="Pesquisar"
                  className="absolute right-1 w-10 h-9 rounded-full bg-[#D4AF37] text-[#0B0B0B] flex items-center justify-center hover:bg-[#0B0B0B] hover:text-[#D4AF37] transition-colors cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                </button>
              </form>

              {/* Predictive Autocomplete Dropdown */}
              {searchFocused && (
                <div className="absolute left-0 right-0 top-13 z-50 rounded-2xl bg-white border border-black/10 shadow-2xl overflow-hidden">
                  {query.trim().length < 2 ? (
                    <div className="p-4 space-y-3">
                      <p className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider font-semibold text-[#856817]">
                        <TrendingUp className="w-3.5 h-3.5" />
                        Buscas em alta
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {TRENDING_SEARCHES.map((term) => (
                          <button
                            key={term}
                            type="button"
                            onClick={() => {
                              setQuery(term);
                              setSearchFocused(false);
                              router.push(`/catalogo?q=${encodeURIComponent(term)}`);
                            }}
                            className="px-3 py-1.5 rounded-full bg-[#F8F5EC] hover:bg-[#0B0B0B] hover:text-[#D4AF37] text-xs font-medium text-[#0B0B0B] transition-colors cursor-pointer"
                          >
                            {term}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : searching ? (
                    <div className="p-5 text-xs text-[#6B5F4F] text-center">
                      A pesquisar fragrâncias...
                    </div>
                  ) : searchResults &&
                    (searchResults.products.length > 0 ||
                      searchResults.brands.length > 0) ? (
                    <div className="divide-y divide-black/[0.06]">
                      {searchResults.brands.length > 0 && (
                        <div className="px-4 py-2.5 bg-[#FAF8F5] flex flex-wrap items-center gap-2">
                          <span className="text-[10px] uppercase tracking-wider font-semibold text-[#6B5F4F]">
                            Marcas:
                          </span>
                          {searchResults.brands.map((b) => (
                            <Link
                              key={b.id}
                              href={`/catalogo?marca=${b.slug}`}
                              onClick={() => setSearchFocused(false)}
                              className="px-2.5 py-0.5 rounded-full bg-white border border-black/10 text-xs font-semibold text-[#0B0B0B] hover:border-[#D4AF37]"
                            >
                              {b.name}
                            </Link>
                          ))}
                        </div>
                      )}
                      <div className="p-2 max-h-72 overflow-y-auto">
                        {searchResults.products.map((prod) => (
                          <Link
                            key={prod.id}
                            href={`/perfume/${prod.slug}`}
                            onClick={() => setSearchFocused(false)}
                            className="flex items-center justify-between gap-3 p-2 rounded-xl hover:bg-[#F8F5EC] transition-colors"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                src={
                                  prod.images[0] ||
                                  "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=120&q=60"
                                }
                                alt={prod.name}
                                className="w-10 h-10 rounded-lg object-cover bg-[#0B0B0B] shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="text-[10px] uppercase tracking-wider text-[#6B5F4F] font-semibold">
                                  {prod.brand.name} · {prod.volume}
                                </p>
                                <p className="text-sm font-semibold text-[#0B0B0B] truncate">
                                  {prod.name}
                                </p>
                              </div>
                            </div>
                            <span className="text-xs font-bold text-[#856817] tabular-nums shrink-0">
                              {formatKz(prod.promoPrice ?? prod.price)}
                            </span>
                          </Link>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchFocused(false);
                          router.push(
                            `/catalogo?q=${encodeURIComponent(query.trim())}`
                          );
                        }}
                        className="w-full py-2.5 text-xs font-semibold text-[#856817] hover:bg-[#F8F5EC] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        Ver todos os resultados <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="p-5 text-xs text-[#6B5F4F] text-center">
                      Nenhum perfume encontrado para &quot;{query.trim()}&quot;.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Two-Line Natura-Style Utilities */}
            <div className="flex items-center gap-3 xl:gap-5">
              {/* Olá! / iniciar sessão */}
              <Link
                href="/admin/login"
                className="hidden xl:flex items-center gap-2 text-left hover:opacity-80 transition-opacity"
              >
                <div className="relative">
                  <User className="w-5 h-5 text-[#0B0B0B]" />
                  <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#D4AF37]" />
                </div>
                <div className="leading-tight">
                  <p className="text-[10px] text-[#6B5F4F]">olá!</p>
                  <p className="text-xs font-semibold text-[#0B0B0B]">
                    iniciar sessão
                  </p>
                </div>
              </Link>

              {/* Entrega ou retirada / informe sua zona */}
              <div className="relative hidden md:block">
                <button
                  type="button"
                  onClick={() => setRegionOpen((v) => !v)}
                  className="flex items-center gap-2 text-left hover:opacity-80 transition-opacity cursor-pointer"
                >
                  <MapPin className="w-5 h-5 text-[#0B0B0B] shrink-0" />
                  <div className="leading-tight max-w-[130px]">
                    <p className="text-[10px] text-[#6B5F4F]">
                      entrega ou retirada
                    </p>
                    <p className="text-xs font-semibold text-[#0B0B0B] truncate">
                      {selectedRegion}
                    </p>
                  </div>
                </button>

                {regionOpen && (
                  <div className="absolute right-0 top-11 z-50 w-64 rounded-2xl bg-white text-[#0B0B0B] shadow-2xl border border-black/10 p-2 space-y-0.5">
                    <p className="px-3 py-1.5 text-[10px] uppercase tracking-wider font-semibold text-[#6B5F4F]">
                      Escolha sua zona em Angola
                    </p>
                    {DELIVERY_REGIONS.map((reg) => (
                      <button
                        key={reg}
                        type="button"
                        onClick={() => pickRegion(reg)}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                          selectedRegion === reg
                            ? "bg-[#F8F5EC] font-semibold text-[#856817]"
                            : "hover:bg-slate-50 text-[#0B0B0B]"
                        }`}
                      >
                        {reg}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Aproveitar / cupom 10% */}
              <button
                type="button"
                onClick={copyCoupon}
                className="hidden xl:flex items-center gap-2 text-left hover:opacity-80 transition-opacity cursor-pointer"
              >
                <BadgePercent className="w-5 h-5 text-[#0B0B0B]" />
                <div className="leading-tight">
                  <p className="text-[10px] text-[#6B5F4F]">aproveitar</p>
                  <p className="text-xs font-semibold text-[#0B0B0B]">
                    {couponCopied ? "BEMVINDO10!" : "cupom 10%"}
                  </p>
                </div>
              </button>

              {/* Heart Favorites */}
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event("ls-open-favs"))}
                aria-label="Abrir favoritos"
                className="relative p-1.5 text-[#0B0B0B] hover:text-[#856817] transition-colors cursor-pointer"
              >
                <Heart
                  className={`w-5 h-5 ${
                    favCount > 0 ? "fill-[#D4AF37] text-[#D4AF37]" : ""
                  }`}
                />
                {favCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-[#0B0B0B] text-[#D4AF37] text-[10px] font-bold flex items-center justify-center">
                    {favCount}
                  </span>
                )}
              </button>

              {/* Shopping Bag with Prominent Counter Badge (estilo Print 1) */}
              <button
                type="button"
                onClick={() => setIsOpen(true)}
                aria-label="Abrir sacola"
                className="relative p-1.5 text-[#0B0B0B] hover:text-[#856817] transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-5 h-5" />
                <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-[#D4AF37] text-[#0B0B0B] text-[11px] font-bold flex items-center justify-center shadow-xs">
                  {totalItems}
                </span>
              </button>
            </div>
          </div>

          {/* Mobile Search Pill */}
          <div className="lg:hidden">
            <form onSubmit={handleSearch} className="relative flex items-center">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="o que está buscando hoje?"
                className="w-full pl-4 pr-11 py-2 rounded-full bg-white border border-black/10 text-sm text-[#0B0B0B] placeholder:text-[#6B5F4F]/80 focus:outline-none focus:border-[#D4AF37]"
              />
              <button
                type="submit"
                aria-label="Pesquisar"
                className="absolute right-1 w-8 h-8 rounded-full bg-[#D4AF37] text-[#0B0B0B] flex items-center justify-center"
              >
                <Search className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>

          {/* 4. Frosted Glass Floating Category Pill Bar (flutua translúcida sobre o Hero!) */}
          <nav
            aria-label="Categorias principais"
            className="hidden lg:block relative"
          >
            <div
              className={`rounded-full px-2.5 py-1.5 flex items-center justify-between gap-1 text-[13px] transition-all duration-300 ${
                isHome && !scrolled
                  ? "bg-white/75 backdrop-blur-xl border border-white/60 shadow-[0_8px_28px_rgba(11,11,11,0.12)]"
                  : "bg-[#F8F5EC]/95 border border-black/[0.06] shadow-xs"
              }`}
            >
              {PILL_NAV_LINKS.map((link) => (
                <Link
                  key={link.href + link.label}
                  href={link.href}
                  onMouseEnter={() => setActiveMega(link.megaKey || null)}
                  onClick={() => setActiveMega(null)}
                  className={`px-3.5 py-1.5 rounded-full transition-all whitespace-nowrap ${
                    link.featuredPill
                      ? "bg-[#D4AF37] text-[#0B0B0B] font-semibold hover:bg-[#0B0B0B] hover:text-[#D4AF37]"
                      : activeMega && link.megaKey === activeMega
                      ? "bg-white text-[#856817] font-semibold shadow-2xs"
                      : "text-[#0B0B0B] font-medium hover:bg-white/80 hover:text-[#856817]"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Multi-Column Mega Menu Dropdown */}
            {megaData && (
              <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 rounded-3xl bg-white border border-black/10 shadow-2xl overflow-hidden">
                <div className="px-8 py-7 grid grid-cols-12 gap-8">
                  <div className="col-span-4 space-y-3">
                    <div>
                      <p className="font-display text-2xl font-semibold text-[#0B0B0B]">
                        {megaData.title}
                      </p>
                      <p className="text-xs text-[#6B5F4F] mt-0.5">
                        {megaData.subtitle}
                      </p>
                    </div>
                    <ul className="space-y-2 pt-2">
                      {megaData.links.map((item) => (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            onClick={() => setActiveMega(null)}
                            className="text-sm text-[#0B0B0B]/80 hover:text-[#856817] hover:translate-x-1 inline-block transition-all"
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="col-span-3 border-l border-black/[0.06] pl-8 space-y-3">
                    <p className="text-[11px] uppercase tracking-wider font-semibold text-[#856817]">
                      Por Faixa de Preço (Kz)
                    </p>
                    <ul className="space-y-2 text-sm">
                      {[
                        { label: "Até 85.000 Kz", href: "/catalogo?maxPrice=85000" },
                        { label: "Até 120.000 Kz", href: "/catalogo?maxPrice=120000" },
                        { label: "Até 180.000 Kz", href: "/catalogo?maxPrice=180000" },
                        { label: "Alta Perfumaria", href: "/catalogo?categoria=nicho-e-luxo" },
                        { label: "Todas as Ofertas", href: "/catalogo?promo=true" },
                      ].map((item) => (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            onClick={() => setActiveMega(null)}
                            className="text-[#0B0B0B]/80 hover:text-[#856817] transition-colors"
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="col-span-5">
                    <Link
                      href={megaData.promoHref}
                      onClick={() => setActiveMega(null)}
                      className="group relative h-52 rounded-2xl overflow-hidden bg-[#0B0B0B] flex items-end p-6"
                    >
                      <img
                        src={megaData.promoImg}
                        alt={megaData.promoTitle}
                        className="absolute inset-0 w-full h-full object-cover opacity-65 group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B]/90 via-[#0B0B0B]/30 to-transparent" />
                      <div className="relative z-10 text-white space-y-1">
                        <span className="text-[10px] uppercase tracking-[0.22em] text-[#D4AF37] font-semibold">
                          Destaque LS
                        </span>
                        <p className="font-display text-2xl font-semibold">
                          {megaData.promoTitle}
                        </p>
                        <p className="text-xs text-white/80">
                          {megaData.promoDesc}
                        </p>
                      </div>
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </nav>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-b border-black/10 px-4 py-4 space-y-1 text-sm shadow-xl">
          {PILL_NAV_LINKS.map((link) => (
            <Link
              key={link.href + link.label}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={`block py-2.5 px-3 rounded-xl capitalize ${
                link.featuredPill
                  ? "text-[#0B0B0B] font-semibold bg-[#D4AF37]/25"
                  : "text-[#0B0B0B] hover:bg-[#F8F5EC]"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
