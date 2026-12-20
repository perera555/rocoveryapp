import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth/session";
import { investigationSchema } from "@/lib/validation";
import { buildAssessment, buildPlan } from "@/lib/recovery/engine";
import { getPlatform } from "@/lib/recovery/links";
import { z } from "zod";

const createSchema = z.object({
  title: z.string().min(1).max(160).optional(),
  facts: investigationSchema,
});

function caseNumber(): string {
  return "AR-" + crypto.randomBytes(4).toString("hex").toUpperCase();
}

function severityToPriority(sev: string): "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" {
  if (sev === "CRITICAL") return "CRITICAL";
  if (sev === "HIGH") return "HIGH";
  if (sev === "MEDIUM") return "MEDIUM";
  return "LOW";
}

function incidentType(f: z.infer<typeof investigationSchema>) {
  if (f.codesGoToOtherEmail) return "CODES_TO_OTHER_EMAIL" as const;
  if (f.recoveryEmailChanged) return "RECOVERY_EMAIL_CHANGED" as const;
  if (f.passwordChanged) return "PASSWORD_CHANGED" as const;
  if (f.accountDisabled) return "DISABLED" as const;
  if (f.accountLocked) return "LOCKED" as const;
  return "OTHER" as const;
}

export async function GET() {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  const cases = await prisma.recoveryCase.findMany({
    where: { userId: session.id },
    orderBy: { updatedAt: "desc" },
    include: { platform: true },
  });
  return NextResponse.json({ cases });
}

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }
  const { facts } = parsed.data;

  // Recompute on the server — never trust client-sent assessment/plan.
  const assessment = buildAssessment(facts);
  const plan = buildPlan(facts);
  const platformMeta = getPlatform(facts.platform);
  const platformName = platformMeta?.name ?? facts.platform;
  const title =
    parsed.data.title ?? `${platformName} recovery — ${new Date().toLocaleDateString()}`;

  const created = await prisma.recoveryCase.create({
    data: {
      caseNumber: caseNumber(),
      userId: session.id,
      incidentType: incidentType(facts),
      title,
      priority: severityToPriority(assessment.severity),
      status: "INVESTIGATION", // never auto-submitted
      notes: null,
      investigation: {
        create: {
          originalEmail: facts.originalEmail ?? null,
          emailStillLinked: "UNKNOWN",
          accountDisabled: facts.accountDisabled ? "USER_REPORTED" : "UNKNOWN",
          accountDeleted: "UNKNOWN",
        },
      },
      assessment: {
        create: {
          severity: assessment.severity,
          likelihood: assessment.likelihood,
          summary: assessment.summary,
          factors: assessment.factors as unknown as object,
        },
      },
      plan: {
        create: {
          generatedFor: facts.platform,
          steps: {
            create: plan.steps.map((s) => ({
              stepNumber: s.stepNumber,
              action: s.action,
              instructions: s.instructions,
              reason: s.reason,
              officialUrl: s.officialUrl ?? null,
              status: "PENDING",
              evidenceRefs: s.tags,
            })),
          },
        },
      },
      ...(facts.platform === "facebook"
        ? {
            facebookCase: {
              create: {
                originalEmail: facts.originalEmail ?? null,
                maskedRecoveryEmail: facts.maskedRecoveryEmail ?? null,
                recoveryEmailMismatch: assessment.recoveryEmailMismatch,
                passwordChanged: facts.passwordChanged,
                phoneChanged: facts.phoneChanged,
                twoFactorEnabled: facts.twoFactorEnabled,
                originalEmailAccess: facts.originalEmailAccessible,
                inaccessibleBand: facts.inaccessibleBand ?? null,
                priorAttemptsFailed: facts.priorAttemptsFailed,
                notificationsFound: facts.securityNotificationsFound,
                discoveredAt: assessment.recoveryEmailMismatch ? new Date() : null,
              },
            },
          }
        : {}),
      timeline: {
        create: { event: "Case created", detail: `Assessment severity: ${assessment.severity}` },
      },
    },
    select: { id: true, caseNumber: true },
  });

  await prisma.auditLog.create({
    data: { userId: session.id, action: "case.create", entity: "RecoveryCase", entityId: created.id },
  });
  await prisma.notification.create({
    data: {
      userId: session.id,
      title: `Case ${created.caseNumber} created`,
      body: `Your ${platformName} recovery case is ready. Follow your plan and track progress.`,
    },
  });

  return NextResponse.json({ ok: true, id: created.id, caseNumber: created.caseNumber });
}
