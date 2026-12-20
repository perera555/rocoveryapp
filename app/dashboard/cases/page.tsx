import { Suspense } from "react";
import Link from "next/link";
import Protected from "@/components/Protected";
import { prisma } from "@/lib/db";

export const metadata = { title: "My Recovery Cases — ACCOUNTRESCUE AI" };

const STATUS_LABEL: Record<string, string> = {
  DRAFT: "Draft",
  INVESTIGATION: "Investigation",
  READY_FOR_RECOVERY: "Ready for recovery",
  SUBMITTED_BY_USER: "Submitted by you",
  AWAITING_RESPONSE: "Awaiting response",
  VERIFICATION_REQUIRED: "Verification required",
  RECOVERED: "Recovered",
  UNSUCCESSFUL: "Unsuccessful",
  CLOSED: "Closed",
};

async function CaseList({ userId }: { userId: string }) {
  const cases = await prisma.recoveryCase.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    include: { platform: true },
  });

  if (cases.length === 0) {
    return (
      <div className="card p-8 text-center">
        <p className="text-ink-dim mb-4">You have no cases yet.</p>
        <Link href="/dashboard/new" className="btn-gold px-4 py-2 text-sm">Start a new recovery</Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {cases.map((c) => (
        <Link key={c.id} href={`/dashboard/cases/${c.id}`} className="card p-4 flex items-center justify-between no-underline hover:border-[var(--gold-500)]">
          <div>
            <div className="font-medium text-ink">{c.title}</div>
            <div className="text-ink-dim text-sm">
              {c.platform?.name ?? "General"} · Case {c.caseNumber} · {new Date(c.dateReported).toLocaleDateString()}
            </div>
          </div>
          <span className="badge badge-reported">{STATUS_LABEL[c.status] ?? c.status}</span>
        </Link>
      ))}
    </div>
  );
}

export default function CasesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">My Recovery Cases</h1>
          <p className="text-ink-dim mt-1">Every case, from investigation to outcome.</p>
        </div>
        <Link href="/dashboard/new" className="btn-gold px-4 py-2 text-sm">New case</Link>
      </div>
      <Suspense fallback={<div className="card p-8 text-center text-ink-dim">Loading…</div>}>
        <Protected>{(user) => <CaseList userId={user.id} />}</Protected>
      </Suspense>
    </div>
  );
}
