import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth/session";
import { z } from "zod";

const patchSchema = z.object({
  status: z
    .enum([
      "DRAFT", "INVESTIGATION", "READY_FOR_RECOVERY", "SUBMITTED_BY_USER",
      "AWAITING_RESPONSE", "VERIFICATION_REQUIRED", "RECOVERED", "UNSUCCESSFUL", "CLOSED",
    ])
    .optional(),
  notes: z.string().max(5000).optional(),
  outcome: z.string().max(2000).optional(),
  // Explicit user confirmation required to move into a submitted state.
  confirmSubmit: z.boolean().optional(),
});

async function owned(id: string, userId: string) {
  const c = await prisma.recoveryCase.findUnique({ where: { id } });
  return c && c.userId === userId ? c : null;
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  const { id } = await params;
  const existing = await owned(id, session.id);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  const { status, notes, outcome, confirmSubmit } = parsed.data;

  // Never mark a request submitted without explicit user confirmation (spec §11).
  if (status === "SUBMITTED_BY_USER" && !confirmSubmit) {
    return NextResponse.json(
      { error: "Submission requires explicit confirmation (confirmSubmit)" },
      { status: 400 }
    );
  }

  const updated = await prisma.recoveryCase.update({
    where: { id },
    data: {
      ...(status ? { status } : {}),
      ...(notes !== undefined ? { notes } : {}),
      ...(outcome !== undefined ? { outcome } : {}),
    },
  });
  if (status) {
    await prisma.recoveryTimeline.create({
      data: { caseId: id, event: `Status changed to ${status}`, detail: null },
    });
  }
  return NextResponse.json({ ok: true, status: updated.status });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  const { id } = await params;
  const existing = await owned(id, session.id);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await prisma.recoveryCase.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
