import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminRole } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

const updateSchema = z.object({
  isActive: z.boolean().optional(),
  role: z.enum(["ADMIN", "MANAGER", "STAFF"]).optional(),
  newPassword: z.string().min(8).optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireAdminRole(["ADMIN"]);
  if (error) return error;

  const { id } = await context.params;
  const body = await req.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  if (id === session.id && parsed.data.isActive === false) {
    return NextResponse.json(
      { error: "Não pode desativar a sua própria conta." },
      { status: 400 }
    );
  }

  if (id === session.id && parsed.data.role && parsed.data.role !== "ADMIN") {
    return NextResponse.json(
      { error: "Não pode remover o perfil ADMIN da sua própria conta." },
      { status: 400 }
    );
  }

  const data: Record<string, unknown> = {};
  if (parsed.data.isActive !== undefined) data.isActive = parsed.data.isActive;
  if (parsed.data.role !== undefined) data.role = parsed.data.role;
  if (parsed.data.newPassword) {
    data.passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
    data.failedLoginAttempts = 0;
    data.lockedUntil = null;
  }

  const user = await prisma.adminUser.update({
    where: { id },
    data,
    select: { id: true, name: true, email: true, role: true, isActive: true },
  });

  await recordAuditLog({
    admin: session,
    action: "USER_UPDATE",
    entity: "AdminUser",
    entityId: id,
    details: `Utilizador atualizado: ${user.email} (ativo: ${user.isActive}, perfil: ${user.role})`,
  });

  return NextResponse.json({ user });
}
