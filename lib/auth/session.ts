import "server-only";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import crypto from "node:crypto";
import { prisma } from "@/lib/db";

// Session management: a signed JWT in an httpOnly, secure, sameSite cookie,
// backed by a Session row (so sessions can be revoked server-side).

const COOKIE = "ar_session";
const DAY = 60 * 60 * 24;
const MAX_AGE = DAY * 7;

function secret(): Uint8Array {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) {
    throw new Error("SESSION_SECRET must be set to a 32+ char random string");
  }
  return new TextEncoder().encode(s);
}

function sha256(v: string): string {
  return crypto.createHash("sha256").update(v).digest("hex");
}

export interface SessionUser {
  id: string;
  email: string;
  role: string;
  plan: string;
  name: string | null;
}

export async function createSession(
  userId: string,
  meta?: { ip?: string; userAgent?: string }
): Promise<void> {
  const raw = crypto.randomUUID() + crypto.randomUUID();
  const tokenHash = sha256(raw);
  const expiresAt = new Date(Date.now() + MAX_AGE * 1000);

  await prisma.session.create({
    data: { userId, tokenHash, expiresAt, ip: meta?.ip, userAgent: meta?.userAgent },
  });

  const jwt = await new SignJWT({ sub: userId, sid: raw })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());

  const store = await cookies();
  store.set(COOKIE, jwt, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const jwt = store.get(COOKIE)?.value;
  if (!jwt) return null;
  try {
    const { payload } = await jwtVerify(jwt, secret());
    const userId = payload.sub as string;
    const raw = payload.sid as string;
    if (!userId || !raw) return null;

    const session = await prisma.session.findUnique({
      where: { tokenHash: sha256(raw) },
    });
    if (!session || session.userId !== userId || session.expiresAt < new Date()) {
      return null;
    }
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return null;
    return {
      id: user.id,
      email: user.email,
      role: user.role,
      plan: user.plan,
      name: user.name,
    };
  } catch {
    return null;
  }
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const jwt = store.get(COOKIE)?.value;
  if (jwt) {
    try {
      const { payload } = await jwtVerify(jwt, secret());
      const raw = payload.sid as string;
      if (raw) {
        await prisma.session.deleteMany({ where: { tokenHash: sha256(raw) } });
      }
    } catch {
      /* ignore */
    }
  }
  store.delete(COOKIE);
}

export async function requireUser(): Promise<SessionUser> {
  const u = await getSessionUser();
  if (!u) throw new Error("UNAUTHORISED");
  return u;
}
