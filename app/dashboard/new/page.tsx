import Link from "next/link";
import { PLATFORMS } from "@/lib/recovery/links";

export const metadata = { title: "Start New Recovery — ACCOUNTRESCUE AI" };

export default function NewRecoveryPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Start a new recovery</h1>
        <p className="text-ink-dim mt-1">Choose where to begin. Each path builds a personalised plan you can track.</p>
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        <Link href="/dashboard/facebook" className="card p-5 no-underline hover:border-[var(--gold-500)]">
          <div className="text-gold-300 font-semibold">Facebook</div>
          <div className="text-ink-dim text-sm mt-1">Full investigation workspace, including unfamiliar-recovery-email cases.</div>
        </Link>
        <Link href="/dashboard/investigate" className="card p-5 no-underline hover:border-[var(--gold-500)]">
          <div className="text-gold-300 font-semibold">Another platform</div>
          <div className="text-ink-dim text-sm mt-1">Smart email investigation for any supported platform.</div>
        </Link>
        <Link href="/dashboard/assistant" className="card p-5 no-underline hover:border-[var(--gold-500)]">
          <div className="text-gold-300 font-semibold">Not sure? Ask the assistant</div>
          <div className="text-ink-dim text-sm mt-1">Describe what happened and get pointed to the right path.</div>
        </Link>
      </div>
      <div>
        <h2 className="text-sm uppercase tracking-wider text-ink-dim mb-2">Supported platforms</h2>
        <div className="flex flex-wrap gap-2">
          {PLATFORMS.map((p) => (
            <span key={p.slug} className="badge badge-unknown">{p.name}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
