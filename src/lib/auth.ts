import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const COOKIE_NAME = "ls_admin_session";

function isSecureCookie(): boolean {
  return (
    process.env.NODE_ENV === "production" &&
    Boolean(process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://"))
  );
}

function getJwtSecret(): Uint8Array {
  const secret =
    process.env.JWT_SECRET || "ls-perfumes-angola-fallback-secret-key-2026";
  return new TextEncoder().encode(secret);
}

export interface AdminSession {
  id: string;
  email: string;
  name: string;
  role: string;
}

export async function signAdminToken(payload: AdminSession): Promise<string> {
  return new SignJWT({
    id: payload.id,
    email: payload.email,
    name: payload.name,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("12h")
    .sign(getJwtSecret());
}

export async function verifyAdminToken(
  token: string
): Promise<AdminSession | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (
      typeof payload.id === "string" &&
      typeof payload.email === "string" &&
      typeof payload.name === "string" &&
      typeof payload.role === "string"
    ) {
      return {
        id: payload.id,
        email: payload.email,
        name: payload.name,
        role: payload.role,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}

export async function setAdminSessionCookie(session: AdminSession) {
  const token = await signAdminToken(session);
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureCookie(),
    path: "/",
    maxAge: 60 * 60 * 12,
  });
}

export async function clearAdminSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureCookie(),
    path: "/",
    maxAge: 0,
  });
}

export async function requireAdminApi(): Promise<
  { session: AdminSession; error: null } | { session: null; error: NextResponse }
> {
  const session = await getAdminSession();
  if (!session) {
    return {
      session: null,
      error: NextResponse.json(
        { error: "Não autenticado. Inicie sessão no painel administrativo." },
        { status: 401 }
      ),
    };
  }

  // Valida se a conta continua ativa e obtém o perfil atualizado em tempo real
  const dbUser = await prisma.adminUser.findUnique({
    where: { id: session.id },
    select: { id: true, name: true, email: true, role: true, isActive: true },
  });

  if (!dbUser || !dbUser.isActive) {
    return {
      session: null,
      error: NextResponse.json(
        { error: "Sessão revogada ou conta desativada." },
        { status: 401 }
      ),
    };
  }

  return {
    session: {
      id: dbUser.id,
      email: dbUser.email,
      name: dbUser.name,
      role: dbUser.role,
    },
    error: null,
  };
}

export async function requireAdminRole(
  allowedRoles: string[]
): Promise<
  { session: AdminSession; error: null } | { session: null; error: NextResponse }
> {
  const auth = await requireAdminApi();
  if (auth.error) return auth;
  if (!allowedRoles.includes(auth.session.role)) {
    return {
      session: null,
      error: NextResponse.json(
        { error: "Sem permissão para esta ação. Contacte um administrador." },
        { status: 403 }
      ),
    };
  }
  return auth;
}
