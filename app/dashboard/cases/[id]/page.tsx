import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import Protected from "@/components/Protected";
import { prisma } from "@/lib/db";
import CaseSteps from "./CaseSteps";
import CaseStatusControl from "./CaseStatusControl";

export const metadata = { title: "Case — ACCOUNTRESCUE AI" };

async function CaseDetail({ userId, params }: { userId: string; params: Promise<{ id: string }> }) {
  const { id: caseId } = await params;
  const c = await prisma.recoveryCase.findUnique({
    where: { id: caseId },
    include: {
      platform: true,
      assessment: true,
      facebookCase: true,
      plan: { include: { steps: { orderBy: { stepNumber: "asc" } } } },
      timeline: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!c || c.userId !== userId) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/dashboard/cases" className="text-sm text-ink-dim">← All cases</Link>
          <h1 className="text-2xl font-bold mt-1">{c.title}</h1>
          <p className="text-ink-dim text-sm">{c.platform?.name ?? "General"} · Case {c.caseNumber} · Priority {c.priority}</p>
        </div>
        <CaseStatusControl caseId={c.id} status={c.status} />
      </div>

      {c.assessment && (
        <section className="card p-6">
          <h2 className="font-semibold text-gold-300 mb-2">Assessment</h2>
          <div className="flex gap-4 text-sm mb-3">
            <span>Severity: <strong>{c.assessment.severity}</strong></span>
            <span>Path difficulty: <strong>{c.assessment.likelihood}</strong></span>
          </div>
          <p className="text-sm text-ink-dim">{c.assessment.summary}</p>
        </section>
      )}

      {c.plan && (
        <section className="card p-6">
          <h2 className="font-semibold text-gold-300 mb-3">Recovery plan</h2>
          <CaseSteps
            steps={c.plan.steps.map((s) => ({
              id: s.id,
              stepNumber: s.stepNumber,
              action: s.action,
              instructions: s.instructions,
              reason: s.reason,
              officialUrl: s.officialUrl,
              status: s.status,
            }))}
          />
        </section>
      )}

      <section className="card p-6">
        <h2 className="font-semibold text-gold-300 mb-3">Timeline</h2>
        <ul className="space-y-2 text-sm">
          {c.timeline.map((t) => (
            <li key={t.id} className="flex justify-between border-t border-[var(--line)] pt-2">
              <span className="text-ink">{t.event}</span>
              <span className="text-ink-dim">{new Date(t.createdAt).toLocaleString()}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default function CasePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="card p-8 text-center text-ink-dim">Loading…</div>}>
      <Protected>{(user) => <CaseDetail userId={user.id} params={params} />}</Protected>
    </Suspense>
  );
}
