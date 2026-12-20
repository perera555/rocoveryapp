import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { registerSchema } from "@/lib/validation";
import crypto from "node:crypto";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }
  const { email, password, name } = parsed.data;
  const normEmail = email.trim().toLowerCase();

  const existing = await prisma.user.findUnique({ where: { email: normEmail } });
  if (existing) {
    // Do not reveal whether an email is registered beyond a generic message.
    return NextResponse.json({ error: "Could not create account with those details" }, { status: 409 });
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: { email: normEmail, passwordHash, name: name ?? null, profile: { create: {} } },
  });

  // Email-verification token (would be emailed in production).
  const rawToken = crypto.randomBytes(32).toString("hex");
  await prisma.verificationToken.create({
    data: {
      userId: user.id,
      tokenHash: crypto.createHash("sha256").update(rawToken).digest("hex"),
      purpose: "email_verify",
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
    },
  });

  await prisma.auditLog.create({
    data: { userId: user.id, action: "user.register", entity: "User", entityId: user.id },
  });

  await createSession(user.id);
  return NextResponse.json({ ok: true, userId: user.id });
}
