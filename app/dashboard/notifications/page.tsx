import { Suspense } from "react";
import Protected from "@/components/Protected";
import { prisma } from "@/lib/db";

export const metadata = { title: "Notifications — ACCOUNTRESCUE AI" };

async function List({ userId }: { userId: string }) {
  const items = await prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  if (items.length === 0) {
    return <div className="card p-8 text-center text-ink-dim">No notifications yet. We&apos;ll let you know when there&apos;s an update on a case.</div>;
  }
  return (
    <div className="space-y-2">
      {items.map((n) => (
        <div key={n.id} className={`card p-4 ${n.read ? "opacity-70" : ""}`}>
          <div className="flex items-center justify-between">
            <div className="font-medium text-ink">{n.title}</div>
            {!n.read && <span className="badge badge-reported">New</span>}
          </div>
          {n.body && <p className="text-sm text-ink-dim mt-1">{n.body}</p>}
          <div className="text-xs text-ink-dim mt-2">{new Date(n.createdAt).toLocaleString()}</div>
        </div>
      ))}
    </div>
  );
}

export default function NotificationsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Notifications</h1>
        <p className="text-ink-dim mt-1">Updates about your cases and account.</p>
      </div>
      <Suspense fallback={<div className="card p-8 text-center text-ink-dim">Loading…</div>}>
        <Protected>{(user) => <List userId={user.id} />}</Protected>
      </Suspense>
    </div>
  );
}
