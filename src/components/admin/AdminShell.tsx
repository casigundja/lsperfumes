"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Tags,
  Boxes,
  ShoppingBag,
  Image as ImageIcon,
  Settings,
  Ticket,
  Users,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";
import { LSLogo } from "@/components/LSLogo";
import type { AdminSession } from "@/lib/auth";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles?: string[];
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: "Visão Geral",
    items: [
      { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
      { href: "/admin/vendas", label: "Vendas & WhatsApp", icon: ShoppingBag },
    ],
  },
  {
    label: "Catálogo & Estoque",
    items: [
      { href: "/admin/produtos", label: "Produtos", icon: Package },
      { href: "/admin/catalogo", label: "Categorias & Marcas", icon: Tags },
      { href: "/admin/estoque", label: "Controle de Estoque", icon: Boxes },
    ],
  },
  {
    label: "Loja & Sistema",
    items: [
      { href: "/admin/cupons", label: "Cupons de Desconto", icon: Ticket, roles: ["ADMIN", "MANAGER"] },
      { href: "/admin/marketing", label: "Banners & Entregas", icon: ImageIcon, roles: ["ADMIN", "MANAGER"] },
      { href: "/admin/equipa", label: "Equipa & Segurança", icon: Users, roles: ["ADMIN", "MANAGER", "STAFF"] },
      { href: "/admin/configuracoes", label: "Configurações & Logs", icon: Settings, roles: ["ADMIN", "MANAGER"] },
    ],
  },
];

const PAGE_TITLES: Record<string, string> = {
  "/admin": "Dashboard Executivo",
  "/admin/produtos": "Gestão de Produtos",
  "/admin/catalogo": "Categorias & Marcas",
  "/admin/estoque": "Controle de Estoque",
  "/admin/vendas": "Vendas & Pedidos WhatsApp",
  "/admin/cupons": "Cupons de Desconto",
  "/admin/marketing": "Banners & Zonas de Entrega",
  "/admin/equipa": "Equipa & Segurança",
  "/admin/configuracoes": "Configurações & Auditoria",
};

export function AdminShell({
  session,
  children,
}: {
  session: AdminSession;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const currentTitle = PAGE_TITLES[pathname] || "Painel Administrativo";
  const initials = session.name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#F8F9FB] text-[#0B0B0B] flex">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-68 bg-[#0B0B0B] text-[#F8F5EC] border-r border-white/[0.08] flex flex-col transition-transform duration-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-[#D4AF37]/30">
          <Link href="/admin" className="min-w-0">
            <LSLogo variant="compact" theme="dark" />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-[#F8F5EC]/70 hover:text-[#D4AF37]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-6 overflow-y-auto">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-1">
              <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F8F5EC]/60">
                {group.label}
              </p>
              {group.items
                .filter(
                  (item) => !item.roles || item.roles.includes(session.role)
                )
                .map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all ${
                      active
                        ? "bg-[#D4AF37]/15 text-[#D4AF37]"
                        : "text-[#F8F5EC]/82 hover:bg-white/[0.06] hover:text-[#F8F5EC]"
                    }`}
                  >
                    {active && (
                      <span className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-[#D4AF37]" />
                    )}
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? "text-[#D4AF37]" : "text-[#F8F5EC]/65"
                      }`}
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-white/[0.08] space-y-3 bg-[#080808]">
          <div className="flex items-center gap-3 px-1">
            <div className="w-8 h-8 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#D4AF37] flex items-center justify-center text-xs font-semibold shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#F8F5EC] truncate">
                {session.name}
              </p>
              <p className="text-[11px] text-[#F8F5EC]/45 truncate">
                {session.email}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white/[0.06] border border-white/[0.08] text-xs font-medium text-[#F8F5EC]/85 hover:border-[#D4AF37]/50 hover:text-[#D4AF37] transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Ver Loja
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-300 text-xs font-medium hover:bg-red-500/20 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sair
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Modern Sticky Topbar — Obsidian & Gold frame for sharp contrast over white content */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 lg:px-8 bg-[#0B0B0B] text-[#F8F5EC] border-b border-[#D4AF37]/30 shadow-md shadow-black/15 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Abrir menu"
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#D4AF37] hover:bg-white/10"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#D4AF37]/85 hidden sm:block">
                LS Perfumes
              </p>
              <h2 className="text-sm sm:text-base font-semibold text-[#F8F5EC] truncate">
                {currentTitle}
              </h2>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
