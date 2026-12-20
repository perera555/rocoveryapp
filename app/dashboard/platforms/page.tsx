import Link from "next/link";
import { PLATFORMS } from "@/lib/recovery/links";

export const metadata = { title: "Platform Directory — ACCOUNTRESCUE AI" };

export default function PlatformsPage() {
  const byCategory = PLATFORMS.reduce<Record<string, typeof PLATFORMS>>((acc, p) => {
    (acc[p.category] ??= []).push(p);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Platform Directory</h1>
        <p className="text-ink-dim mt-1">Official recovery resources for each platform. Links open the platform&apos;s own pages — we never host look-alike login pages.</p>
      </div>
      {Object.entries(byCategory).map(([cat, items]) => (
        <section key={cat}>
          <h2 className="text-gold-300 font-semibold mb-2 text-sm uppercase tracking-wider">{cat}</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {items.map((p) => (
              <div key={p.slug} className="card p-5">
                <div className="flex items-center justify-between">
                  <div className="font-semibold text-ink">{p.name}</div>
                  {p.slug === "facebook" && (
                    <Link href="/dashboard/facebook" className="text-xs btn-ghost px-3 py-1">Open workspace</Link>
                  )}
                </div>
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  {p.hacked && <a href={p.hacked} target="_blank" rel="noopener noreferrer" className="btn-ghost px-3 py-1">Compromised account ↗</a>}
                  {p.identify && <a href={p.identify} target="_blank" rel="noopener noreferrer" className="btn-ghost px-3 py-1">Identify / verify ↗</a>}
                  {p.recover && <a href={p.recover} target="_blank" rel="noopener noreferrer" className="btn-ghost px-3 py-1">Recover access ↗</a>}
                  {p.twoFactor && <a href={p.twoFactor} target="_blank" rel="noopener noreferrer" className="btn-ghost px-3 py-1">Enable 2FA ↗</a>}
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
