import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

const schema = z.object({
  currentPassword: z.string().min(6, "Informe a palavra-passe atual"),
  newPassword: z
    .string()
    .min(8, "A nova palavra-passe deve ter pelo menos 8 caracteres"),
});

export async function POST(req: Request) {
  const { session, error } = await requireAdminApi();
  if (error) return error;

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Dados inválidos." },
      { status: 400 }
    );
  }

  const user = await prisma.adminUser.findUnique({ where: { id: session.id } });
  if (!user) {
    return NextResponse.json({ error: "Utilizador não encontrado." }, { status: 404 });
  }

  const valid = await bcrypt.compare(parsed.data.currentPassword, user.passwordHash);
  if (!valid) {
    return NextResponse.json(
      { error: "A palavra-passe atual está incorreta." },
      { status: 400 }
    );
  }

  const newHash = await bcrypt.hash(parsed.data.newPassword, 12);
  await prisma.adminUser.update({
    where: { id: user.id },
    data: { passwordHash: newHash },
  });

  await recordAuditLog({
    admin: session,
    action: "PASSWORD_CHANGE",
    entity: "AdminUser",
    entityId: user.id,
    details: `Palavra-passe alterada por ${user.email}`,
  });

  return NextResponse.json({ ok: true });
}
