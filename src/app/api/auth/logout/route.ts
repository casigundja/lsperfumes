import { NextResponse } from "next/server";
import { clearAdminSessionCookie, getAdminSession } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

export async function POST() {
  const session = await getAdminSession();
  await clearAdminSessionCookie();

  if (session) {
    await recordAuditLog({
      admin: session,
      action: "ADMIN_LOGOUT",
      entity: "AdminUser",
      entityId: session.id,
      details: `Sessão terminada por ${session.email}`,
    });
  }

  return NextResponse.json({ ok: true });
}
