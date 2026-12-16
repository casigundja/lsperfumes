import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { setAdminSessionCookie } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

const loginSchema = z.object({
  email: z.string().email("E-mail inválido"),
  password: z.string().min(6, "Palavra-passe inválida"),
});

const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Credenciais inválidas." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const user = await prisma.adminUser.findUnique({ where: { email } });

    if (!user || !user.isActive) {
      return NextResponse.json(
        { error: "E-mail ou palavra-passe incorretos." },
        { status: 401 }
      );
    }

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      const remainingMin = Math.ceil(
        (user.lockedUntil.getTime() - Date.now()) / 60000
      );
      return NextResponse.json(
        {
          error: `Conta temporariamente bloqueada por tentativas excessivas. Tente novamente em ${remainingMin} min.`,
        },
        { status: 429 }
      );
    }

    const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!valid) {
      const attempts = user.failedLoginAttempts + 1;
      const shouldLock = attempts >= MAX_ATTEMPTS;
      await prisma.adminUser.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: shouldLock ? 0 : attempts,
          lockedUntil: shouldLock
            ? new Date(Date.now() + LOCK_MINUTES * 60 * 1000)
            : null,
        },
      });

      return NextResponse.json(
        {
          error: shouldLock
            ? `Demasiadas tentativas falhadas. Acesso bloqueado por ${LOCK_MINUTES} minutos.`
            : "E-mail ou palavra-passe incorretos.",
        },
        { status: shouldLock ? 429 : 401 }
      );
    }

    await prisma.adminUser.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: 0,
        lockedUntil: null,
        lastLoginAt: new Date(),
      },
    });

    const session = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    };

    await setAdminSessionCookie(session);
    await recordAuditLog({
      admin: session,
      action: "ADMIN_LOGIN",
      entity: "AdminUser",
      entityId: user.id,
      details: `Sessão iniciada por ${user.email}`,
    });

    return NextResponse.json({ user: session });
  } catch (err) {
    console.error("Erro no login:", err);
    return NextResponse.json(
      { error: "Erro interno ao autenticar." },
      { status: 500 }
    );
  }
}
