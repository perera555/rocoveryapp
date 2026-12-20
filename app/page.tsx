import Link from "next/link";

const FEATURES = [
  ["Facebook Recovery Engine", "A guided workspace for stolen passwords, changed recovery emails, codes going to an unfamiliar address, and accounts locked for years."],
  ["Smart Email Investigation", "Enter your original email, describe what happened, and get a clear assessment that separates verified evidence from what is only reported."],
  ["Unknown Recovery Email Detection", "Compare your registered email with the unfamiliar masked address the platform shows, and flag a possible unauthorised change."],
  ["Automatic Recovery Plans", "Personalised, step-by-step official procedures with reasons, official links, and progress tracking."],
  ["Appeal Generator", "Professional identity-verification letters in English, Sinhala and Tamil — built only from your own facts."],
  ["Evidence Vault & Cases", "Organise screenshots, notifications and correspondence privately, and track every case to its outcome."],
];

export default function Home() {
  return (
    <main className="flex-1">
      <header className="max-w-6xl mx-auto px-6 pt-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img src="/icon.svg" alt="" width={34} height={34} />
          <span className="font-bold tracking-wide">ACCOUNTRESCUE <span className="gold-text">AI</span></span>
        </div>
        <nav className="flex items-center gap-3">
          <Link href="/login" className="btn-ghost px-4 py-2 text-sm">Log in</Link>
          <Link href="/register" className="btn-gold px-4 py-2 text-sm">Get started</Link>
        </nav>
      </header>

      <section className="max-w-6xl mx-auto px-6 pt-20 pb-16 text-center">
        <p className="text-gold-300 tracking-[0.3em] text-xs font-semibold mb-4">RECOVER. PROTECT. SECURE.</p>
        <h1 className="text-4xl md:text-6xl font-bold leading-tight">
          Take back your <span className="gold-text">hacked accounts</span><br className="hidden md:block" /> the legitimate way
        </h1>
        <p className="text-ink-dim max-w-2xl mx-auto mt-6 text-lg">
          ACCOUNTRESCUE AI helps legitimate owners investigate compromised accounts, organise evidence,
          and navigate each platform&apos;s <strong>official</strong> recovery process — including Facebook accounts
          locked for years with verification codes going to an unfamiliar email.
        </p>
        <div className="flex items-center justify-center gap-4 mt-8">
          <Link href="/dashboard/facebook" className="btn-gold px-6 py-3">Start Facebook recovery</Link>
          <Link href="/register" className="btn-ghost px-6 py-3">Create an account</Link>
        </div>
        <p className="text-ink-dim text-xs mt-6 max-w-xl mx-auto">
          We never collect passwords, codes or OTPs, never intercept verification messages, and never
          access accounts you don&apos;t control. Only the platform can approve a recovery.
        </p>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-24 grid md:grid-cols-3 gap-5">
        {FEATURES.map(([title, body]) => (
          <div key={title} className="card p-6">
            <h3 className="font-semibold text-gold-300 mb-2">{title}</h3>
            <p className="text-ink-dim text-sm leading-relaxed">{body}</p>
          </div>
        ))}
      </section>

      <footer className="border-t border-[var(--line)] py-8 text-center text-ink-dim text-sm">
        ACCOUNTRESCUE AI — a legitimate recovery-assistance platform. Not affiliated with Facebook, Google, Microsoft, Apple or any platform.
      </footer>
    </main>
  );
}
