"use client";

import React, { useEffect, useState } from "react";
import { Save, History } from "lucide-react";
import { formatDateAO } from "@/lib/format";

interface SettingsData {
  storeName: string;
  tagline: string;
  whatsappNumber: string;
  phoneDisplay: string;
  email: string;
  address: string;
  city: string;
  instagramUrl: string;
  facebookUrl: string;
  workingHours: string;
  aboutStory: string;
  deliveryPolicy: string;
  returnPolicy: string;
  paymentMethodsInfo: string;
}

interface AuditRow {
  id: string;
  adminName: string;
  action: string;
  entity: string;
  details: string | null;
  createdAt: string;
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SettingsData | null>(null);
  const [logs, setLogs] = useState<AuditRow[]>([]);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  async function load() {
    const [sRes, aRes] = await Promise.all([
      fetch("/api/admin/settings"),
      fetch("/api/admin/audit"),
    ]);
    const [sData, aData] = await Promise.all([sRes.json(), aRes.json()]);
    setSettings(sData.settings || null);
    setLogs(aData.logs || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setSavedMsg("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (res.ok) {
        setSavedMsg("Configurações da loja atualizadas com sucesso.");
        load();
      } else {
        setSavedMsg(data.error || "Sem permissão para alterar configurações.");
      }
    } finally {
      setSaving(false);
    }
  }

  if (!settings) {
    return <p className="text-sm text-[#6B5F4F]">A carregar configurações...</p>;
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.25em] text-[#856817] font-semibold">
          Loja & Segurança
        </p>
        <h1 className="font-display text-3xl font-semibold text-[#0B0B0B]">
          Configurações Comerciais & Auditoria
        </h1>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white border border-[#6B5F4F]/20 rounded-xl p-6 space-y-5 text-sm shadow-xs"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-[#0B0B0B]">
            WhatsApp Comercial, Contactos e Políticas
          </h2>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D4AF37] text-[#0B0B0B] text-xs font-semibold hover:bg-[#E6C766] cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {saving ? "A guardar..." : "Guardar Alterações"}
          </button>
        </div>

        {savedMsg && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">
            {savedMsg}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-[#6B5F4F] font-medium mb-1">
              Nome da Loja
            </label>
            <input
              value={settings.storeName}
              onChange={(e) =>
                setSettings({ ...settings, storeName: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 focus:border-[#D4AF37] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-[#6B5F4F] font-medium mb-1">
              Slogan / Tagline
            </label>
            <input
              value={settings.tagline}
              onChange={(e) =>
                setSettings({ ...settings, tagline: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 focus:border-[#D4AF37] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs text-[#6B5F4F] font-medium mb-1">
              Número WhatsApp (apenas dígitos com 244)
            </label>
            <input
              value={settings.whatsappNumber}
              onChange={(e) =>
                setSettings({ ...settings, whatsappNumber: e.target.value })
              }
              placeholder="244923456789"
              className="w-full px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 focus:border-[#D4AF37] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-[#6B5F4F] font-medium mb-1">
              Telefone Exibido na Loja
            </label>
            <input
              value={settings.phoneDisplay}
              onChange={(e) =>
                setSettings({ ...settings, phoneDisplay: e.target.value })
              }
              placeholder="+244 923 456 789"
              className="w-full px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 focus:border-[#D4AF37] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs text-[#6B5F4F] font-medium mb-1">
              E-mail de Contacto
            </label>
            <input
              type="email"
              value={settings.email}
              onChange={(e) =>
                setSettings({ ...settings, email: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 focus:border-[#D4AF37] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-[#6B5F4F] font-medium mb-1">
              Horário de Atendimento
            </label>
            <input
              value={settings.workingHours}
              onChange={(e) =>
                setSettings({ ...settings, workingHours: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 focus:border-[#D4AF37] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs text-[#6B5F4F] font-medium mb-1">
              Morada / Localização
            </label>
            <input
              value={settings.address}
              onChange={(e) =>
                setSettings({ ...settings, address: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 focus:border-[#D4AF37] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs text-[#6B5F4F] font-medium mb-1">
              Instagram URL
            </label>
            <input
              value={settings.instagramUrl}
              onChange={(e) =>
                setSettings({ ...settings, instagramUrl: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 focus:border-[#D4AF37] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-[#6B5F4F] font-medium mb-1">
              Facebook URL
            </label>
            <input
              value={settings.facebookUrl}
              onChange={(e) =>
                setSettings({ ...settings, facebookUrl: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 focus:border-[#D4AF37] focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-4 pt-2">
          <div>
            <label className="block text-xs text-[#6B5F4F] font-medium mb-1">
              História da Marca (página Sobre)
            </label>
            <textarea
              rows={3}
              value={settings.aboutStory}
              onChange={(e) =>
                setSettings({ ...settings, aboutStory: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 focus:border-[#D4AF37] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-[#6B5F4F] font-medium mb-1">
              Política de Entrega
            </label>
            <textarea
              rows={2}
              value={settings.deliveryPolicy}
              onChange={(e) =>
                setSettings({ ...settings, deliveryPolicy: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 focus:border-[#D4AF37] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-[#6B5F4F] font-medium mb-1">
              Política de Trocas e Devoluções
            </label>
            <textarea
              rows={2}
              value={settings.returnPolicy}
              onChange={(e) =>
                setSettings({ ...settings, returnPolicy: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 focus:border-[#D4AF37] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-[#6B5F4F] font-medium mb-1">
              Informações de Pagamento (Angola)
            </label>
            <textarea
              rows={2}
              value={settings.paymentMethodsInfo}
              onChange={(e) =>
                setSettings({ ...settings, paymentMethodsInfo: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg bg-white border border-[#6B5F4F]/25 focus:border-[#D4AF37] focus:outline-none"
            />
          </div>
        </div>
      </form>

      {/* Audit Log */}
      <div className="bg-white border border-[#6B5F4F]/20 rounded-xl p-5 space-y-4 shadow-xs">
        <h2 className="font-display text-2xl font-semibold text-[#0B0B0B] inline-flex items-center gap-2">
          <History className="w-5 h-5 text-[#856817]" />
          Histórico de Ações Administrativas
        </h2>
        <div className="divide-y divide-[#6B5F4F]/15 text-xs">
          {logs.map((log) => (
            <div
              key={log.id}
              className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1"
            >
              <div>
                <span className="font-semibold text-[#856817] mr-2">
                  {log.action}
                </span>
                <span className="text-[#0B0B0B]">
                  {log.adminName} — {log.details}
                </span>
              </div>
              <span className="text-[#6B5F4F] shrink-0">
                {formatDateAO(log.createdAt)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
