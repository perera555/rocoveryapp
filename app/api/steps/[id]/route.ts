import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth/session";
import { z } from "zod";

const schema = z.object({
  status: z.enum(["PENDING", "IN_PROGRESS", "DONE", "SKIPPED", "BLOCKED"]).optional(),
  userNotes: z.string().max(3000).optional(),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  const { id } = await params;

  // Ownership check via the step -> plan -> case -> user chain.
  const step = await prisma.recoveryStep.findUnique({
    where: { id },
    include: { plan: { include: { case: true } } },
  });
  if (!step || step.plan.case.userId !== session.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const updated = await prisma.recoveryStep.update({
    where: { id },
    data: {
      ...(parsed.data.status ? { status: parsed.data.status } : {}),
      ...(parsed.data.userNotes !== undefined ? { userNotes: parsed.data.userNotes } : {}),
    },
  });
  return NextResponse.json({ ok: true, status: updated.status });
}
