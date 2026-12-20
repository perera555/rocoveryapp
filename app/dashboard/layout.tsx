import Link from "next/link";
import type { ReactNode } from "react";

const NAV: { href: string; label: string }[] = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/cases", label: "My Recovery Cases" },
  { href: "/dashboard/facebook", label: "Facebook Recovery" },
  { href: "/dashboard/new", label: "Start New Recovery" },
  { href: "/dashboard/investigate", label: "Smart Email Investigation" },
  { href: "/dashboard/assistant", label: "AI Recovery Assistant" },
  { href: "/dashboard/progress", label: "Recovery Progress" },
  { href: "/dashboard/vault", label: "Evidence Vault" },
  { href: "/dashboard/security", label: "Security Centre" },
  { href: "/dashboard/platforms", label: "Platform Directory" },
  { href: "/dashboard/reports", label: "Recovery Reports" },
  { href: "/dashboard/notifications", label: "Notifications" },
  { href: "/dashboard/settings", label: "Settings" },
];

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex-1 flex">
      <aside className="w-64 shrink-0 border-r border-[var(--line)] bg-navy-900/60 min-h-screen hidden md:flex flex-col">
        <Link href="/dashboard" className="flex items-center gap-2 px-5 py-5 no-underline">
          <img src="/icon.svg" alt="" width={28} height={28} />
          <span className="font-bold text-sm text-ink">ACCOUNTRESCUE <span className="gold-text">AI</span></span>
        </Link>
        <nav className="flex-1 px-3 pb-6 space-y-1 overflow-y-auto">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="block px-3 py-2 rounded-lg text-sm text-ink-dim hover:bg-[rgba(212,175,55,0.08)] hover:text-ink no-underline"
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="px-5 py-4 border-t border-[var(--line)]">
          <form action="/api/auth/logout" method="post">
            <button className="btn-ghost w-full py-2 text-sm">Log out</button>
          </form>
        </div>
      </aside>
      <div className="flex-1 min-w-0">
        <header className="md:hidden flex items-center justify-between px-5 py-4 border-b border-[var(--line)]">
          <span className="font-bold text-sm">ACCOUNTRESCUE <span className="gold-text">AI</span></span>
          <Link href="/dashboard" className="text-sm">Menu</Link>
        </header>
        <main className="p-6 max-w-5xl mx-auto">{children}</main>
      </div>
    </div>
  );
}
