"use client";

import React, { useEffect, useState } from "react";
import { KeyRound, UserPlus, Shield } from "lucide-react";
import { formatDateAO } from "@/lib/format";

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "MANAGER" | "STAFF";
  isActive: boolean;
  lastLoginAt: string | null;
}

const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Administrador (Acesso total)",
  MANAGER: "Gestor (Catálogo & Vendas)",
  STAFF: "Atendente WhatsApp (Operação)",
};

export default function AdminTeamPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [canManageTeam, setCanManageTeam] = useState(true);

  // Own password
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwdMsg, setPwdMsg] = useState("");

  // New team member
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"ADMIN" | "MANAGER" | "STAFF">("STAFF");
  const [teamMsg, setTeamMsg] = useState("");

  async function loadUsers() {
    const res = await fetch("/api/admin/users");
    if (res.status === 403) {
      setCanManageTeam(false);
      return;
    }
    const data = await res.json();
    setUsers(data.users || []);
  }

  useEffect(() => {
    loadUsers();
  }, []);

  async function changeOwnPassword(e: React.FormEvent) {
    e.preventDefault();
    setPwdMsg("");
    const res = await fetch("/api/auth/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setPwdMsg(data.error || "Erro ao alterar palavra-passe.");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setPwdMsg("Palavra-passe atualizada com sucesso.");
  }

  async function createMember(e: React.FormEvent) {
    e.preventDefault();
    setTeamMsg("");
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, role }),
    });
    const data = await res.json();
    if (!res.ok) {
      setTeamMsg(data.error || "Erro ao criar conta.");
      return;
    }
    setName("");
    setEmail("");
    setPassword("");
    setTeamMsg("Membro da equipa criado com sucesso.");
    loadUsers();
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#856817] font-semibold">
          Segurança & Acessos
        </p>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0B0B0B]">
          Equipa & Troca de Palavra-passe
        </h1>
      </div>

      {/* Change own password */}
      <form
        onSubmit={changeOwnPassword}
        className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4 text-sm shadow-[0_1px_3px_rgba(0,0,0,0.03)]"
      >
        <h2 className="text-sm font-semibold text-[#0B0B0B] inline-flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-[#856817]" />
          Alterar Minha Palavra-passe
        </h2>

        {pwdMsg && (
          <p className="text-xs font-medium text-[#856817]">{pwdMsg}</p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Palavra-passe atual"
            className="px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 focus:bg-white focus:border-[#0B0B0B] focus:outline-none"
          />
          <input
            type="password"
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Nova palavra-passe (mín. 8 caracteres)"
            className="px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 focus:bg-white focus:border-[#0B0B0B] focus:outline-none"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#0B0B0B] text-[#D4AF37] text-xs font-semibold hover:bg-[#1a1a1a] cursor-pointer"
          >
            Atualizar Palavra-passe
          </button>
        </div>
      </form>

      {/* Team Management */}
      {canManageTeam ? (
        <div className="space-y-6">
          <form
            onSubmit={createMember}
            className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4 text-sm shadow-[0_1px_3px_rgba(0,0,0,0.03)]"
          >
            <h2 className="text-sm font-semibold text-[#0B0B0B] inline-flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-[#856817]" />
              Adicionar Membro da Equipa
            </h2>

            {teamMsg && (
              <p className="text-xs font-medium text-[#856817]">{teamMsg}</p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nome completo *"
                className="px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 focus:bg-white focus:border-[#0B0B0B] focus:outline-none"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="E-mail *"
                className="px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 focus:bg-white focus:border-[#0B0B0B] focus:outline-none"
              />
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Palavra-passe inicial *"
                className="px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 focus:bg-white focus:border-[#0B0B0B] focus:outline-none"
              />
              <select
                value={role}
                onChange={(e) =>
                  setRole(e.target.value as "ADMIN" | "MANAGER" | "STAFF")
                }
                className="px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 focus:bg-white focus:border-[#0B0B0B] focus:outline-none"
              >
                <option value="STAFF">Atendente (STAFF)</option>
                <option value="MANAGER">Gestor (MANAGER)</option>
                <option value="ADMIN">Administrador (ADMIN)</option>
              </select>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#0B0B0B] text-[#D4AF37] text-xs font-semibold hover:bg-[#1a1a1a] cursor-pointer"
              >
                Criar Conta
              </button>
            </div>
          </form>

          <div className="bg-white border border-slate-200/80 rounded-2xl overflow-x-auto shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-3.5 px-5">Utilizador</th>
                  <th className="py-3.5 px-4">Perfil</th>
                  <th className="py-3.5 px-4">Último Acesso</th>
                  <th className="py-3.5 px-5 text-right">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-5">
                      <p className="font-medium text-[#0B0B0B]">{u.name}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5 text-[#856817]" />
                        {ROLE_LABELS[u.role] || u.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500 tabular-nums">
                      {u.lastLoginAt ? formatDateAO(u.lastLoginAt) : "Nunca"}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/users/${u.id}`, {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ isActive: !u.isActive }),
                          });
                          loadUsers();
                        }}
                        className={`text-xs font-semibold cursor-pointer ${
                          u.isActive ? "text-emerald-700" : "text-slate-400"
                        }`}
                      >
                        {u.isActive ? "Ativo" : "Desativado"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 text-sm text-slate-600">
          O seu perfil não tem permissão para gerir contas de outros membros. Contacte um Administrador.
        </div>
      )}
    </div>
  );
}
