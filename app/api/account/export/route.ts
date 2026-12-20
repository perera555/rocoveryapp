import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";

// Data export (GDPR-style). Returns the user's own data as JSON. Never
// includes password hashes or session tokens.
export async function GET() {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const user = await prisma.user.findUnique({
    where: { id: session.id },
    include: {
      profile: true,
      cases: {
        include: {
          facebookCase: true,
          investigation: true,
          assessment: true,
          plan: { include: { steps: true } },
          timeline: true,
          emailEvidence: true,
          profileInv: true,
          appeals: true,
        },
      },
      appeals: true,
      notifications: true,
      securityReports: true,
      subscription: true,
    },
  });
  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { passwordHash: _omit, ...safe } = user;
  void _omit;

  return new NextResponse(JSON.stringify(safe, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="accountrescue-export-${user.id}.json"`,
    },
  });
}
