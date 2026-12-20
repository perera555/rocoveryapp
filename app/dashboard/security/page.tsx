export const metadata = { title: "Security Centre — ACCOUNTRESCUE AI" };

const SECTIONS: { title: string; points: string[] }[] = [
  {
    title: "Password security",
    points: [
      "Use a unique password for every account — never reuse one.",
      "Aim for length: a passphrase of 4+ random words beats a short complex one.",
      "Use a reputable password manager so you never have to remember or reuse.",
    ],
  },
  {
    title: "Two-factor authentication (2FA)",
    points: [
      "Turn on 2FA everywhere it is offered — ideally an authenticator app or hardware key.",
      "SMS 2FA is better than none, but app/hardware keys resist SIM-swap attacks.",
      "Save your backup codes somewhere safe and offline.",
    ],
  },
  {
    title: "Email protection",
    points: [
      "Your email is the master key to most accounts — protect it with the strongest 2FA.",
      "Review your email's recovery phone and address regularly for anything unfamiliar.",
      "Watch for silent inbox rules that auto-delete or forward security alerts.",
    ],
  },
  {
    title: "Phishing prevention",
    points: [
      "Check the real sender address and the actual link destination before clicking.",
      "Platforms never ask for your password or codes by email or chat.",
      "Type official addresses yourself rather than following links in messages.",
    ],
  },
  {
    title: "Recovery scam detection",
    points: [
      "No legitimate service guarantees recovery for a fee — that is the #1 scam sign.",
      "Never share your password, codes or screens with anyone offering to 'recover' your account.",
      "Official recovery is always free and happens on the platform's own site.",
    ],
  },
  {
    title: "Post-recovery checklist",
    points: [
      "Set a new unique password and enable strong 2FA immediately.",
      "Review active sessions, connected apps, and recovery email/phone.",
      "Check for forwarding rules, added admins, or changed names.",
    ],
  },
];

export default function SecurityPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Security Centre</h1>
        <p className="text-ink-dim mt-1">Protect your accounts and recognise recovery scams.</p>
      </div>
      <div className="card p-4 border-l-4" style={{ borderLeftColor: "var(--danger)" }}>
        <p className="text-sm text-ink-dim">
          <strong className="text-danger">Scam warning:</strong> anyone who guarantees to recover your account,
          asks for payment up front, or requests your password or codes is a scammer. Official recovery is free and
          only happens on the platform&apos;s own website.
        </p>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {SECTIONS.map((s) => (
          <div key={s.title} className="card p-5">
            <h2 className="font-semibold text-gold-300 mb-2">{s.title}</h2>
            <ul className="text-sm text-ink-dim list-disc pl-5 space-y-1">
              {s.points.map((p, i) => <li key={i}>{p}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
