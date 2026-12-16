import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const PORT = 3019;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const prisma = new PrismaClient();

let serverProc: ChildProcess | null = null;

async function waitForServer(url: string, timeoutMs = 25000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${url}/admin/login`);
      if (res.ok) return;
    } catch {
      // still booting
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error("Servidor Next.js não respondeu a tempo.");
}

function extractSessionCookie(res: Response): string {
  const setCookie = res.headers.get("set-cookie") || "";
  const match = setCookie.match(/ls_admin_session=[^;]+/);
  return match ? match[0] : "";
}

describe("Auditoria E2E — Segurança, RBAC, Cupons, Vendas e Estoque", () => {
  let adminCookie = "";
  let staffCookie = "";
  let createdStaffId = "";
  let createdSaleId = "";
  const staffEmail = `staff.audit.${Date.now()}@lsperfumes.ao`;

  before(async () => {
    const nextBin = path.join(process.cwd(), "node_modules", "next", "dist", "bin", "next");
    serverProc = spawn(process.execPath, [nextBin, "start", "-p", String(PORT)], {
      cwd: process.cwd(),
      stdio: "ignore",
    });
    await waitForServer(BASE_URL);
  });

  after(async () => {
    if (createdSaleId) {
      await prisma.stockMovement.deleteMany({ where: { referenceId: createdSaleId } }).catch(() => {});
      await prisma.sale.deleteMany({ where: { id: createdSaleId } }).catch(() => {});
    }
    if (createdStaffId) {
      await prisma.auditLog.deleteMany({ where: { adminUserId: createdStaffId } }).catch(() => {});
      await prisma.adminUser.deleteMany({ where: { id: createdStaffId } }).catch(() => {});
    }
    await prisma.$disconnect();
    if (serverProc) serverProc.kill();
  });

  it("retorna cabeçalhos HTTP de segurança e bloqueia APIs admin sem login (401)", async () => {
    const res = await fetch(`${BASE_URL}/api/admin/dashboard`);
    assert.equal(res.status, 401);
    assert.equal(res.headers.get("x-frame-options"), "DENY");
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");

    const settingsRes = await fetch(`${BASE_URL}/api/admin/settings`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ storeName: "Hack" }),
    });
    assert.equal(settingsRes.status, 401);
  });

  it("valida cupons de desconto na API pública", async () => {
    const okRes = await fetch(`${BASE_URL}/api/coupons/validate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: "BEMVINDO10", subtotal: 100000 }),
    });
    assert.equal(okRes.status, 200);
    const okData = await okRes.json();
    assert.equal(okData.discountAmount, 10000);

    const lowRes = await fetch(`${BASE_URL}/api/coupons/validate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: "BEMVINDO10", subtotal: 20000 }),
    });
    assert.equal(lowRes.status, 400);

    const missingRes = await fetch(`${BASE_URL}/api/coupons/validate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: "INEXISTENTE99", subtotal: 100000 }),
    });
    assert.equal(missingRes.status, 404);
  });

  it("autentica ADMIN e carrega dashboard com sucesso", async () => {
    const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "admin@lsperfumes.ao",
        password: process.env.TEST_ADMIN_PASSWORD || "Admin@LS2026",
      }),
    });
    assert.equal(loginRes.status, 200);
    adminCookie = extractSessionCookie(loginRes);
    assert.ok(adminCookie.startsWith("ls_admin_session="));

    const dashRes = await fetch(`${BASE_URL}/api/admin/dashboard`, {
      headers: { Cookie: adminCookie },
    });
    assert.equal(dashRes.status, 200);
  });

  it("enforça RBAC para STAFF (403 em rotas restritas) e revoga sessão ao desativar conta", async () => {
    const createRes = await fetch(`${BASE_URL}/api/admin/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({
        name: "Atendente Auditoria",
        email: staffEmail,
        password: "StaffPassword@2026",
        role: "STAFF",
      }),
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    createdStaffId = created.user.id;

    const staffLogin = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: staffEmail,
        password: "StaffPassword@2026",
      }),
    });
    assert.equal(staffLogin.status, 200);
    staffCookie = extractSessionCookie(staffLogin);

    // STAFF não pode alterar configurações, ler auditoria nem criar cupons
    const patchSettings = await fetch(`${BASE_URL}/api/admin/settings`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: staffCookie },
      body: JSON.stringify({ storeName: "Tentativa Staff" }),
    });
    assert.equal(patchSettings.status, 403);

    const auditRes = await fetch(`${BASE_URL}/api/admin/audit`, {
      headers: { Cookie: staffCookie },
    });
    assert.equal(auditRes.status, 403);

    const couponRes = await fetch(`${BASE_URL}/api/admin/coupons`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: staffCookie },
      body: JSON.stringify({ code: "HACK50", discountType: "PERCENT", discountValue: 50 }),
    });
    assert.equal(couponRes.status, 403);

    // ADMIN desativa STAFF -> sessão do STAFF é revogada imediatamente (401)
    const disableRes = await fetch(`${BASE_URL}/api/admin/users/${createdStaffId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({ isActive: false }),
    });
    assert.equal(disableRes.status, 200);

    const revokedRes = await fetch(`${BASE_URL}/api/admin/dashboard`, {
      headers: { Cookie: staffCookie },
    });
    assert.equal(revokedRes.status, 401);
  });

  it("cria venda com baixa automática de estoque, estorna ao cancelar e bloqueia reabertura", async () => {
    const product = await prisma.product.findFirst({
      where: { isActive: true, deletedAt: null, stock: { gte: 2 } },
    });
    assert.ok(product, "Deve existir produto com estoque >= 2");
    const stockBefore = product.stock;

    const saleRes = await fetch(`${BASE_URL}/api/admin/sales`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({
        customerName: "Cliente Teste Auditoria",
        customerPhone: "+244 923 000 111",
        deliveryFee: 0,
        paymentMethod: "MULTICAIXA_EXPRESS",
        status: "CONFIRMED",
        items: [{ productId: product.id, quantity: 1 }],
      }),
    });
    assert.equal(saleRes.status, 201);
    const saleData = await saleRes.json();
    createdSaleId = saleData.sale.id;

    const afterSale = await prisma.product.findUnique({ where: { id: product.id } });
    assert.equal(afterSale?.stock, stockBefore - 1);

    // Cancelar venda -> estorna automaticamente +1 unidade
    const cancelRes = await fetch(`${BASE_URL}/api/admin/sales/${createdSaleId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({ status: "CANCELLED" }),
    });
    assert.equal(cancelRes.status, 200);

    const afterCancel = await prisma.product.findUnique({ where: { id: product.id } });
    assert.equal(afterCancel?.stock, stockBefore);

    // Tentar reabrir venda cancelada -> deve ser bloqueado (400)
    const reopenRes = await fetch(`${BASE_URL}/api/admin/sales/${createdSaleId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({ status: "CONFIRMED" }),
    });
    assert.equal(reopenRes.status, 400);
  });
});
