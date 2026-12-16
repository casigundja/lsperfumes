"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, X, Search, MessageCircle, ShoppingBag } from "lucide-react";
import { LSLogo } from "@/components/LSLogo";
import { buildWhatsAppUrl } from "@/lib/format";
import { useCart } from "@/components/store/CartContext";

interface StoreHeaderProps {
  whatsappNumber: string;
}

export function StoreHeader({ whatsappNumber }: StoreHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();
  const { totalItems, setIsOpen } = useCart();

  const waUrl = buildWhatsAppUrl(
    whatsappNumber,
    "Olá, LS Perfumes! Gostaria de receber atendimento para escolher um perfume."
  );

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(q ? `/catalogo?q=${encodeURIComponent(q)}` : "/catalogo");
  }

  return (
    <header className="sticky top-0 z-40 bg-[#0B0B0B]/95 backdrop-blur-md border-b border-[#D4AF37]/20 text-[#F8F5EC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-20 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="shrink-0 focus:outline-none">
            <LSLogo variant="horizontal" theme="dark" />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-8 text-sm tracking-wide">
            <Link
              href="/"
              className="text-[#F8F5EC]/85 hover:text-[#D4AF37] transition-colors"
            >
              Início
            </Link>
            <Link
              href="/catalogo"
              className="text-[#F8F5EC]/85 hover:text-[#D4AF37] transition-colors"
            >
              Catálogo
            </Link>
            <Link
              href="/catalogo?promo=true"
              className="text-[#F8F5EC]/85 hover:text-[#D4AF37] transition-colors"
            >
              Promoções
            </Link>
            <Link
              href="/sobre"
              className="text-[#F8F5EC]/85 hover:text-[#D4AF37] transition-colors"
            >
              Sobre & Entregas
            </Link>
          </nav>

          {/* Desktop actions */}
          <div className="hidden md:flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Pesquisar perfumes"
              className="p-2.5 rounded-lg border border-[#D4AF37]/25 text-[#F8F5EC]/85 hover:text-[#D4AF37] hover:border-[#D4AF37] transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setIsOpen(true)}
              aria-label="Abrir carrinho"
              className="relative p-2.5 rounded-lg border border-[#D4AF37]/25 text-[#F8F5EC]/85 hover:text-[#D4AF37] hover:border-[#D4AF37] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              {totalItems > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-[#D4AF37] text-[#0B0B0B] text-[10px] font-bold flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </button>

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#D4AF37] text-[#0B0B0B] text-sm font-medium hover:bg-[#E6C766] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp
            </a>
          </div>

          {/* Mobile controls */}
          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              aria-label="Abrir carrinho"
              className="relative p-2 rounded-lg text-[#F8F5EC]/85 hover:text-[#D4AF37]"
            >
              <ShoppingBag className="w-5 h-5" />
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-[#D4AF37] text-[#0B0B0B] text-[10px] font-bold flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Pesquisar"
              className="p-2 rounded-lg text-[#F8F5EC]/85 hover:text-[#D4AF37]"
            >
              <Search className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Abrir menu"
              className="p-2 rounded-lg text-[#F8F5EC]/85 hover:text-[#D4AF37]"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <form
            onSubmit={handleSearch}
            className="pb-4 pt-1 flex items-center gap-2"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Pesquisar por perfume, marca ou nota olfativa (ex.: Dior, Sauvage, Chanel)..."
                autoFocus
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#141414] border border-[#D4AF37]/30 text-sm text-[#F8F5EC] placeholder:text-[#F8F5EC]/45 focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2.5 rounded-lg bg-[#D4AF37] text-[#0B0B0B] text-sm font-medium hover:bg-[#E6C766] transition-colors"
            >
              Pesquisar
            </button>
          </form>
        )}
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#D4AF37]/20 bg-[#0B0B0B] px-4 py-5 space-y-3">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-[#F8F5EC] hover:text-[#D4AF37]"
          >
            Início
          </Link>
          <Link
            href="/catalogo"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-[#F8F5EC] hover:text-[#D4AF37]"
          >
            Catálogo Completo
          </Link>
          <Link
            href="/catalogo?promo=true"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-[#F8F5EC] hover:text-[#D4AF37]"
          >
            Promoções
          </Link>
          <Link
            href="/sobre"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-[#F8F5EC] hover:text-[#D4AF37]"
          >
            Sobre & Entregas
          </Link>
          <div className="pt-2">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#D4AF37] text-[#0B0B0B] text-sm font-medium"
            >
              <MessageCircle className="w-4 h-4" />
              Falar no WhatsApp
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
