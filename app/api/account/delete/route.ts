import { NextResponse } from "next/server";
import { getSessionUser, destroySession } from "@/lib/auth/session";
import { prisma } from "@/lib/db";

// Account deletion. Requires an explicit confirmation string from the user.
// Cascades remove all owned data (see schema onDelete: Cascade).
export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  let body: { confirm?: string } = {};
  try {
    body = await req.json();
  } catch {
    /* ignore */
  }
  if (body.confirm !== "DELETE") {
    return NextResponse.json({ error: "Confirmation required" }, { status: 400 });
  }

  await prisma.auditLog.create({
    data: { userId: null, action: "user.delete", entity: "User", entityId: session.id },
  });
  await prisma.user.delete({ where: { id: session.id } });
  await destroySession();

  return NextResponse.json({ ok: true });
}
