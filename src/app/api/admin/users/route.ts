import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminRole } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

const createUserSchema = z.object({
  name: z.string().min(2, "Nome obrigatório"),
  email: z.string().email("E-mail inválido"),
  password: z.string().min(8, "Palavra-passe mínima de 8 caracteres"),
  role: z.enum(["ADMIN", "MANAGER", "STAFF"]).default("STAFF"),
});

export async function GET() {
  const { error } = await requireAdminRole(["ADMIN", "MANAGER"]);
  if (error) return error;

  const users = await prisma.adminUser.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      lastLoginAt: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ users });
}

export async function POST(req: Request) {
  const { session, error } = await requireAdminRole(["ADMIN"]);
  if (error) return error;

  const body = await req.json();
  const parsed = createUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Dados inválidos." },
      { status: 400 }
    );
  }

  try {
    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const user = await prisma.adminUser.create({
      data: {
        name: parsed.data.name.trim(),
        email: parsed.data.email.trim().toLowerCase(),
        passwordHash,
        role: parsed.data.role,
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    await recordAuditLog({
      admin: session,
      action: "USER_CREATE",
      entity: "AdminUser",
      entityId: user.id,
      details: `Membro criado: ${user.name} (${user.email} — ${user.role})`,
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (err: unknown) {
    if ((err as { code?: string })?.code === "P2002") {
      return NextResponse.json(
        { error: "Já existe um utilizador com este e-mail." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Erro ao criar utilizador." },
      { status: 500 }
    );
  }
}
