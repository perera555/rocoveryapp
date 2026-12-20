import { Suspense } from "react";
import Link from "next/link";
import Protected from "@/components/Protected";
import { prisma } from "@/lib/db";

export const metadata = { title: "Recovery Progress — ACCOUNTRESCUE AI" };

const ORDER = [
  "DRAFT", "INVESTIGATION", "READY_FOR_RECOVERY", "SUBMITTED_BY_USER",
  "AWAITING_RESPONSE", "VERIFICATION_REQUIRED", "RECOVERED",
];

async function Progress({ userId }: { userId: string }) {
  const cases = await prisma.recoveryCase.findMany({
    where: { userId },
    include: { plan: { include: { steps: true } }, platform: true },
    orderBy: { updatedAt: "desc" },
  });
  if (cases.length === 0) {
    return <div className="card p-8 text-center text-ink-dim">No cases to track yet. <Link href="/dashboard/new">Start one →</Link></div>;
  }
  return (
    <div className="space-y-4">
      {cases.map((c) => {
        const steps = c.plan?.steps ?? [];
        const doneCount = steps.filter((s) => s.status === "DONE").length;
        const pct = steps.length ? Math.round((doneCount / steps.length) * 100) : 0;
        const stageIdx = Math.max(0, ORDER.indexOf(c.status));
        return (
          <div key={c.id} className="card p-5">
            <div className="flex items-center justify-between mb-2">
              <div className="font-medium">{c.title} <span className="text-ink-dim text-sm">· {c.platform?.name ?? "General"}</span></div>
              <span className="text-sm text-ink-dim">{doneCount}/{steps.length} steps</span>
            </div>
            <div className="h-2 rounded-full bg-navy-700 overflow-hidden">
              <div className="h-full bg-gold-500" style={{ width: `${pct}%` }} />
            </div>
            <div className="flex justify-between mt-2 text-[10px] text-ink-dim">
              {ORDER.map((s, i) => (
                <span key={s} className={i <= stageIdx ? "text-gold-300" : ""}>{s.replace(/_/g, " ")}</span>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function ProgressPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Recovery Progress</h1>
        <p className="text-ink-dim mt-1">Track how far each case has advanced.</p>
      </div>
      <Suspense fallback={<div className="card p-8 text-center text-ink-dim">Loading…</div>}>
        <Protected>{(user) => <Progress userId={user.id} />}</Protected>
      </Suspense>
    </div>
  );
}
