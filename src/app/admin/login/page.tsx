"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, Mail, ArrowLeft } from "lucide-react";
import { LSLogo } from "@/components/LSLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@lsperfumes.ao");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Falha ao autenticar.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Erro de ligação ao servidor.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F8F5EC] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <LSLogo variant="full" theme="dark" />
          <p className="mt-4 text-xs uppercase tracking-[0.28em] text-[#F8F5EC]/60">
            Painel Administrativo · Backoffice
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-[#141414] border border-[#D4AF37]/25 rounded-2xl p-6 sm:p-8 space-y-5 shadow-2xl"
        >
          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/40 text-red-300 text-xs">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs uppercase tracking-wider text-[#F8F5EC]/75">
              E-mail administrativo
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#0B0B0B] border border-[#D4AF37]/25 text-sm text-[#F8F5EC] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs uppercase tracking-wider text-[#F8F5EC]/75">
              Palavra-passe
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#0B0B0B] border border-[#D4AF37]/25 text-sm text-[#F8F5EC] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg bg-[#D4AF37] text-[#0B0B0B] text-sm font-semibold hover:bg-[#E6C766] transition-colors cursor-pointer disabled:opacity-60"
          >
            {loading ? "A validar..." : "Entrar no Painel"}
          </button>
        </form>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#F8F5EC]/60 hover:text-[#D4AF37]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Voltar à loja pública
          </Link>
        </div>
      </div>
    </div>
  );
}
