import { Suspense } from "react";
import Link from "next/link";
import Protected from "@/components/Protected";
import { prisma } from "@/lib/db";

export const metadata = { title: "Recovery Reports — ACCOUNTRESCUE AI" };

async function Reports({ userId }: { userId: string }) {
  const [total, byStatus] = await Promise.all([
    prisma.recoveryCase.count({ where: { userId } }),
    prisma.recoveryCase.groupBy({
      by: ["status"],
      where: { userId },
      _count: { _all: true },
    }),
  ]);

  if (total === 0) {
    return <div className="card p-8 text-center text-ink-dim">No data yet — reports appear once you have cases. <Link href="/dashboard/new">Start one →</Link></div>;
  }

  return (
    <div className="grid md:grid-cols-4 gap-4">
      <div className="card p-5">
        <div className="text-3xl font-bold text-gold-300">{total}</div>
        <div className="text-ink-dim text-sm">Total cases</div>
      </div>
      {byStatus.map((s) => (
        <div key={s.status} className="card p-5">
          <div className="text-3xl font-bold text-ink">{s._count._all}</div>
          <div className="text-ink-dim text-sm">{s.status.replace(/_/g, " ").toLowerCase()}</div>
        </div>
      ))}
    </div>
  );
}

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Recovery Reports</h1>
        <p className="text-ink-dim mt-1">A summary of your recovery activity.</p>
      </div>
      <Suspense fallback={<div className="card p-8 text-center text-ink-dim">Loading…</div>}>
        <Protected>{(user) => <Reports userId={user.id} />}</Protected>
      </Suspense>
    </div>
  );
}
