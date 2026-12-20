import { Suspense } from "react";
import { getSessionUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";

export const metadata = { title: "Admin — ACCOUNTRESCUE AI" };

async function Admin() {
  const session = await getSessionUser();
  if (!session) {
    return <div className="card p-8 text-center text-ink-dim">Please log in.</div>;
  }
  if (session.role !== "ADMIN") {
    return (
      <div className="card p-8 text-center">
        <h2 className="font-semibold text-danger mb-2">Access denied</h2>
        <p className="text-ink-dim text-sm">This area is restricted to administrators.</p>
      </div>
    );
  }

  const [users, cases, platforms, tickets, scams, recentAudits] = await Promise.all([
    prisma.user.count(),
    prisma.recoveryCase.count(),
    prisma.platform.count(),
    prisma.supportTicket.count({ where: { status: { in: ["OPEN", "PENDING"] } } }),
    prisma.scamReport.count(),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 15 }),
  ]);

  const stats: [string, number][] = [
    ["Users", users],
    ["Cases", cases],
    ["Platforms", platforms],
    ["Open tickets", tickets],
    ["Scam reports", scams],
  ];

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-5 gap-4">
        {stats.map(([label, n]) => (
          <div key={label} className="card p-5">
            <div className="text-3xl font-bold text-gold-300">{n}</div>
            <div className="text-ink-dim text-sm">{label}</div>
          </div>
        ))}
      </div>
      <section className="card p-6">
        <h2 className="font-semibold text-gold-300 mb-3">Recent audit log</h2>
        <ul className="space-y-2 text-sm">
          {recentAudits.length === 0 && <li className="text-ink-dim">No activity yet.</li>}
          {recentAudits.map((a) => (
            <li key={a.id} className="flex justify-between border-t border-[var(--line)] pt-2">
              <span className="text-ink">{a.action} {a.entity ? `· ${a.entity}` : ""}</span>
              <span className="text-ink-dim">{new Date(a.createdAt).toLocaleString()}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default function AdminPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p className="text-ink-dim mt-1">System overview. Users&apos; private recovery details are never exposed here.</p>
      </div>
      <Suspense fallback={<div className="card p-8 text-center text-ink-dim">Loading…</div>}>
        <Admin />
      </Suspense>
    </div>
  );
}
