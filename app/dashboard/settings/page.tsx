import { Suspense } from "react";
import Link from "next/link";
import Protected from "@/components/Protected";
import SettingsActions from "./SettingsActions";
import type { SessionUser } from "@/lib/auth/session";

export const metadata = { title: "Settings — ACCOUNTRESCUE AI" };

function Details({ user }: { user: SessionUser }) {
  return (
    <div className="space-y-4">
      <div className="card p-5">
        <h2 className="font-semibold text-gold-300 mb-3">Profile</h2>
        <dl className="text-sm space-y-2">
          <div className="flex justify-between"><dt className="text-ink-dim">Name</dt><dd>{user.name ?? "—"}</dd></div>
          <div className="flex justify-between"><dt className="text-ink-dim">Email</dt><dd>{user.email}</dd></div>
          <div className="flex justify-between"><dt className="text-ink-dim">Plan</dt><dd><span className="badge badge-reported">{user.plan}</span></dd></div>
          <div className="flex justify-between"><dt className="text-ink-dim">Role</dt><dd>{user.role}</dd></div>
        </dl>
      </div>
      {user.role === "ADMIN" && (
        <Link href="/dashboard/admin" className="card p-5 block no-underline hover:border-[var(--gold-500)]">
          <span className="font-semibold text-gold-300">Admin Dashboard →</span>
          <p className="text-ink-dim text-sm mt-1">System overview, users, audit logs.</p>
        </Link>
      )}
      <SettingsActions />
    </div>
  );
}

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-ink-dim mt-1">Manage your account, privacy and data.</p>
      </div>
      <Suspense fallback={<div className="card p-8 text-center text-ink-dim">Loading…</div>}>
        <Protected>{(user) => <Details user={user} />}</Protected>
      </Suspense>
    </div>
  );
}
