import Link from "next/link";

const TOOLS = [
  ["/dashboard/facebook", "Facebook Recovery", "Guided workspace for the hardest Facebook cases."],
  ["/dashboard/investigate", "Smart Email Investigation", "Assess any platform from your email and what happened."],
  ["/dashboard/assistant", "AI Recovery Assistant", "Describe your problem in plain words and get a plan."],
  ["/dashboard/platforms", "Platform Directory", "Official recovery links for every supported platform."],
  ["/dashboard/security", "Security Centre", "Protect your accounts and spot recovery scams."],
  ["/dashboard/cases", "My Recovery Cases", "Track each case from investigation to outcome."],
];

export default function DashboardHome() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Welcome back</h1>
        <p className="text-ink-dim mt-1">Recover. Protect. Secure. Start with the tool that fits your situation.</p>
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        {TOOLS.map(([href, title, body]) => (
          <Link key={href} href={href} className="card p-5 no-underline hover:border-[var(--gold-500)] transition-colors">
            <div className="text-gold-300 font-semibold">{title}</div>
            <div className="text-ink-dim text-sm mt-1">{body}</div>
          </Link>
        ))}
      </div>
      <div className="card p-5">
        <h2 className="font-semibold text-gold-300 mb-2">A note on what we never do</h2>
        <ul className="text-sm text-ink-dim list-disc pl-5 space-y-1">
          <li>We never ask for your passwords, codes or one-time passcodes.</li>
          <li>We never intercept or redirect verification messages.</li>
          <li>We never access email or accounts you don&apos;t control.</li>
          <li>We only ever guide you through each platform&apos;s official process — recovery is never guaranteed.</li>
        </ul>
      </div>
    </div>
  );
}
