"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { buildAssessment, buildPlan, recommendNext } from "@/lib/recovery/engine";
import { generateAppeal, type AppealScenario } from "@/lib/recovery/appeals";
import type { RecoveryFacts, InaccessibleBand, ProfileOutcome, Language } from "@/lib/recovery/types";

const BANDS: { v: InaccessibleBand; label: string }[] = [
  { v: "<30d", label: "Less than 30 days" },
  { v: "1-6m", label: "1–6 months" },
  { v: "6-12m", label: "6–12 months" },
  { v: "1-3y", label: "1–3 years" },
  { v: "3-5y", label: "3–5 years" },
  { v: ">5y", label: "More than 5 years" },
];

const PROFILE_OUTCOMES: { v: ProfileOutcome; label: string }[] = [
  { v: "NOT_CHECKED", label: "Not checked yet" },
  { v: "FOUND", label: "Profile found" },
  { v: "NOT_FOUND", label: "Profile not found" },
  { v: "MULTIPLE_POSSIBLE", label: "Multiple possible profiles" },
];

const SCENARIOS: { v: AppealScenario; label: string }[] = [
  { v: "unauthorised_password_change", label: "Unauthorised password change" },
  { v: "unfamiliar_recovery_email", label: "Unfamiliar recovery email" },
  { v: "missing_verification_access", label: "Missing verification access" },
  { v: "historical_account", label: "Historical account recovery" },
  { v: "prior_attempts_failed", label: "Previous attempts failed" },
];

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center justify-between gap-3 py-2 cursor-pointer">
      <span className="text-sm text-ink-dim">{label}</span>
      <button
        type="button"
        aria-pressed={checked}
        onClick={() => onChange(!checked)}
        className={`w-11 h-6 rounded-full transition-colors ${checked ? "bg-gold-500" : "bg-navy-700"}`}
      >
        <span className={`block w-5 h-5 bg-navy-950 rounded-full transition-transform ${checked ? "translate-x-5" : "translate-x-0.5"}`} />
      </button>
    </label>
  );
}

const CLASS_BADGE: Record<string, string> = {
  VERIFIED: "badge badge-verified",
  USER_REPORTED: "badge badge-reported",
  UNKNOWN: "badge badge-unknown",
};
const CLASS_LABEL: Record<string, string> = {
  VERIFIED: "Verified evidence",
  USER_REPORTED: "You reported",
  UNKNOWN: "Unknown",
};

export default function FacebookWorkspace() {
  // Pre-loaded with the owner's known situation; everything is editable.
  const [facts, setFacts] = useState<RecoveryFacts>({
    platform: "facebook",
    originalEmail: "",
    originalEmailAccessible: true,
    maskedRecoveryEmail: "",
    passwordChanged: true,
    recoveryEmailChanged: false,
    phoneChanged: false,
    phoneAccessible: false,
    codesGoToOtherEmail: true,
    twoFactorEnabled: false,
    accountDisabled: false,
    accountLocked: true,
    inaccessibleBand: "3-5y",
    priorAttemptsFailed: true,
    securityNotificationsFound: false,
    profileOutcome: "NOT_CHECKED",
    alternativeVerificationAvailable: false,
  });

  const set = <K extends keyof RecoveryFacts>(k: K, v: RecoveryFacts[K]) =>
    setFacts((f) => ({ ...f, [k]: v }));

  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");
  const [done, setDone] = useState<number[]>([]);
  const [lang, setLang] = useState<Language>("EN");
  const [scenario, setScenario] = useState<AppealScenario>("unfamiliar_recovery_email");
  const [fullName, setFullName] = useState("");
  const [copied, setCopied] = useState(false);

  const assessment = useMemo(() => buildAssessment(facts), [facts]);
  const plan = useMemo(() => buildPlan(facts), [facts]);
  const next = useMemo(() => recommendNext(plan, done), [plan, done]);

  const appeal = useMemo(
    () =>
      generateAppeal({
        scenario,
        language: lang,
        fullName: fullName || "[Your full name]",
        platformName: "Facebook",
        originalEmail: facts.originalEmail || "[your original email]",
        dateAccessLost: facts.inaccessibleBand ? BANDS.find((b) => b.v === facts.inaccessibleBand)?.label : undefined,
        extraFacts: assessment.recoveryEmailMismatch
          ? "The verification codes are currently going to an email address I do not recognise and have never controlled."
          : undefined,
      }),
    [scenario, lang, fullName, facts.originalEmail, facts.inaccessibleBand, assessment.recoveryEmailMismatch]
  );

  const toggleDone = (n: number) =>
    setDone((d) => (d.includes(n) ? d.filter((x) => x !== n) : [...d, n]));

  const saveCase = async () => {
    setSaving(true);
    setSaveMsg("");
    try {
      const res = await fetch("/api/cases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ facts }),
      });
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setSaveMsg(
          data?.error ??
            `Could not save (server error ${res.status}). Is the database connected? See README.`
        );
        return;
      }
      router.push(`/dashboard/cases/${data.id}`);
    } catch {
      setSaveMsg("Could not reach the server. Check that the app and database are running.");
    } finally {
      setSaving(false);
    }
  };

  const copyAppeal = async () => {
    await navigator.clipboard.writeText(`${appeal.subject}\n\n${appeal.body}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const downloadAppeal = () => {
    const blob = new Blob([`${appeal.subject}\n\n${appeal.body}`], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `facebook-appeal-${scenario}-${lang}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const sevColor =
    assessment.severity === "CRITICAL" || assessment.severity === "HIGH"
      ? "text-danger"
      : assessment.severity === "MEDIUM"
      ? "text-warn"
      : "text-ok";

  return (
    <div className="space-y-6">
      {/* Safety banner */}
      <div className="card p-4 border-l-4" style={{ borderLeftColor: "var(--gold-500)" }}>
        <p className="text-sm text-ink-dim">
          This workspace guides you through <strong className="text-ink">Facebook&apos;s official</strong> recovery
          process. It never collects passwords or codes, never intercepts verification messages, and never accesses an
          email account you don&apos;t control. Only Facebook can move your recovery email back.
        </p>
      </div>

      {/* A. Original email + situation */}
      <section className="card p-6">
        <h2 className="font-semibold text-gold-300 mb-1">Investigation</h2>
        <p className="text-ink-dim text-sm mb-4">Describe your situation. Everything stays in your browser until you choose to save a case.</p>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-ink-dim">Original registered email</label>
            <input
              className="input mt-1"
              type="email"
              placeholder="you@example.com"
              value={facts.originalEmail}
              onChange={(e) => set("originalEmail", e.target.value)}
            />
          </div>
          <div>
            <label className="text-sm text-ink-dim">Unfamiliar masked email Facebook shows (optional)</label>
            <input
              className="input mt-1"
              type="text"
              placeholder="e.g. j•••@g•••l.com"
              value={facts.maskedRecoveryEmail}
              onChange={(e) => set("maskedRecoveryEmail", e.target.value)}
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-x-8 mt-3">
          <div>
            <Toggle label="I can access my original email inbox" checked={facts.originalEmailAccessible} onChange={(v) => set("originalEmailAccessible", v)} />
            <Toggle label="My password was changed by someone else" checked={facts.passwordChanged} onChange={(v) => set("passwordChanged", v)} />
            <Toggle label="The recovery email was changed" checked={facts.recoveryEmailChanged} onChange={(v) => set("recoveryEmailChanged", v)} />
            <Toggle label="Verification codes go to an unfamiliar email" checked={facts.codesGoToOtherEmail} onChange={(v) => set("codesGoToOtherEmail", v)} />
            <Toggle label="The phone number was changed" checked={facts.phoneChanged} onChange={(v) => set("phoneChanged", v)} />
          </div>
          <div>
            <Toggle label="I can still receive SMS on the old number" checked={facts.phoneAccessible} onChange={(v) => set("phoneAccessible", v)} />
            <Toggle label="Two-factor authentication was enabled" checked={facts.twoFactorEnabled} onChange={(v) => set("twoFactorEnabled", v)} />
            <Toggle label="The account appears disabled" checked={facts.accountDisabled} onChange={(v) => set("accountDisabled", v)} />
            <Toggle label="Previous recovery attempts failed" checked={facts.priorAttemptsFailed} onChange={(v) => set("priorAttemptsFailed", v)} />
            <Toggle label="I found old security notifications" checked={facts.securityNotificationsFound} onChange={(v) => set("securityNotificationsFound", v)} />
            <Toggle label="Facebook offered an alternative verification (e.g. ID)" checked={facts.alternativeVerificationAvailable} onChange={(v) => set("alternativeVerificationAvailable", v)} />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4 mt-4">
          <div>
            <label className="text-sm text-ink-dim">How long inaccessible?</label>
            <select className="input mt-1" value={facts.inaccessibleBand} onChange={(e) => set("inaccessibleBand", e.target.value as InaccessibleBand)}>
              {BANDS.map((b) => <option key={b.v} value={b.v}>{b.label}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm text-ink-dim">Is the old profile searchable?</label>
            <select className="input mt-1" value={facts.profileOutcome} onChange={(e) => set("profileOutcome", e.target.value as ProfileOutcome)}>
              {PROFILE_OUTCOMES.map((p) => <option key={p.v} value={p.v}>{p.label}</option>)}
            </select>
          </div>
        </div>
      </section>

      {/* Assessment */}
      <section className="card p-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-semibold text-gold-300">Recovery assessment</h2>
          <div className="flex items-center gap-4 text-sm">
            <span>Severity: <strong className={sevColor}>{assessment.severity}</strong></span>
            <span>Path difficulty: <strong className="text-ink">{assessment.likelihood}</strong></span>
          </div>
        </div>
        {assessment.recoveryEmailMismatch && (
          <div className="mb-3 text-sm text-warn bg-[rgba(242,184,75,.1)] rounded-lg px-3 py-2">
            ⚠ Possible unauthorised recovery-email change detected. The lawful fix is an official identity appeal — see the plan below.
          </div>
        )}
        <p className="text-sm text-ink-dim mb-4">{assessment.summary}</p>
        <div className="space-y-2">
          {assessment.factors.map((f, i) => (
            <div key={i} className="flex items-start justify-between gap-3 text-sm border-t border-[var(--line)] pt-2">
              <div>
                <div className="text-ink">{f.label}</div>
                <div className="text-ink-dim">{f.value}</div>
              </div>
              <span className={CLASS_BADGE[f.classification]}>{CLASS_LABEL[f.classification]}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Plan */}
      <section className="card p-6">
        <div className="flex items-center justify-between mb-1">
          <h2 className="font-semibold text-gold-300">Your personalised recovery plan</h2>
          <button onClick={saveCase} disabled={saving} className="btn-gold px-4 py-2 text-sm">
            {saving ? "Saving…" : "Save as case"}
          </button>
        </div>
        {saveMsg && <p className="text-danger text-sm mb-2">{saveMsg}</p>}
        {next ? (
          <p className="text-sm text-ink-dim mb-4">Recommended next action: <strong className="text-gold-300">Step {next.stepNumber} — {next.action}</strong></p>
        ) : (
          <p className="text-sm text-ok mb-4">All steps marked complete. Keep records of every response you receive.</p>
        )}
        <ol className="space-y-3">
          {plan.steps.map((s) => {
            const complete = done.includes(s.stepNumber);
            return (
              <li key={s.stepNumber} className={`rounded-xl border p-4 ${complete ? "border-ok/40 opacity-70" : "border-[var(--line)]"}`}>
                <div className="flex items-start gap-3">
                  <input type="checkbox" checked={complete} onChange={() => toggleDone(s.stepNumber)} className="mt-1 accent-[var(--gold-500)]" />
                  <div className="flex-1">
                    <div className="font-medium text-ink">{s.stepNumber}. {s.action}</div>
                    <p className="text-sm text-ink-dim mt-1">{s.instructions}</p>
                    <p className="text-xs text-ink-dim mt-2"><span className="text-gold-300">Why:</span> {s.reason}</p>
                    {s.officialUrl && (
                      <a href={s.officialUrl} target="_blank" rel="noopener noreferrer" className="text-xs inline-block mt-2">
                        Official link ↗
                      </a>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Appeal generator */}
      <section className="card p-6">
        <h2 className="font-semibold text-gold-300 mb-1">Appeal letter generator</h2>
        <p className="text-ink-dim text-sm mb-4">Built only from the facts above. Review and edit before sending — never add anything untrue.</p>
        <div className="grid md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="text-sm text-ink-dim">Your full name</label>
            <input className="input mt-1" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Full name" />
          </div>
          <div>
            <label className="text-sm text-ink-dim">Scenario</label>
            <select className="input mt-1" value={scenario} onChange={(e) => setScenario(e.target.value as AppealScenario)}>
              {SCENARIOS.map((s) => <option key={s.v} value={s.v}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm text-ink-dim">Language</label>
            <select className="input mt-1" value={lang} onChange={(e) => setLang(e.target.value as Language)}>
              <option value="EN">English</option>
              <option value="SI">සිංහල (Sinhala)</option>
              <option value="TA">தமிழ் (Tamil)</option>
            </select>
          </div>
        </div>
        <div className="bg-navy-950 border border-[var(--line)] rounded-xl p-4">
          <div className="text-sm text-gold-300 mb-2">Subject: {appeal.subject}</div>
          <pre className="text-sm text-ink whitespace-pre-wrap font-sans">{appeal.body}</pre>
        </div>
        <div className="flex gap-3 mt-4">
          <button onClick={copyAppeal} className="btn-gold px-4 py-2 text-sm">{copied ? "Copied ✓" : "Copy"}</button>
          <button onClick={downloadAppeal} className="btn-ghost px-4 py-2 text-sm">Download .txt</button>
        </div>
      </section>
    </div>
  );
}
