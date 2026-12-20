"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { buildAssessment, buildPlan, recommendNext } from "@/lib/recovery/engine";
import { PLATFORMS } from "@/lib/recovery/links";
import type { RecoveryFacts, InaccessibleBand, ProfileOutcome } from "@/lib/recovery/types";

const BANDS: { v: InaccessibleBand; label: string }[] = [
  { v: "<30d", label: "Less than 30 days" },
  { v: "1-6m", label: "1–6 months" },
  { v: "6-12m", label: "6–12 months" },
  { v: "1-3y", label: "1–3 years" },
  { v: "3-5y", label: "3–5 years" },
  { v: ">5y", label: "More than 5 years" },
];

const WHAT: { key: keyof RecoveryFacts; label: string }[] = [
  { key: "passwordChanged", label: "Password was changed by someone else" },
  { key: "recoveryEmailChanged", label: "Recovery email was changed" },
  { key: "codesGoToOtherEmail", label: "Codes go to an unfamiliar email" },
  { key: "phoneChanged", label: "Phone number was changed" },
  { key: "accountDisabled", label: "Account appears disabled" },
  { key: "accountLocked", label: "Account is locked" },
  { key: "priorAttemptsFailed", label: "Previous attempts failed" },
];

const CLASS_BADGE: Record<string, string> = {
  VERIFIED: "badge badge-verified",
  USER_REPORTED: "badge badge-reported",
  UNKNOWN: "badge badge-unknown",
};
const CLASS_LABEL: Record<string, string> = {
  VERIFIED: "Verified",
  USER_REPORTED: "You reported",
  UNKNOWN: "Unknown",
};

export default function InvestigateWorkspace() {
  const [facts, setFacts] = useState<RecoveryFacts>({
    platform: "instagram",
    originalEmail: "",
    originalEmailAccessible: true,
    maskedRecoveryEmail: "",
    passwordChanged: false,
    recoveryEmailChanged: false,
    phoneChanged: false,
    phoneAccessible: true,
    codesGoToOtherEmail: false,
    twoFactorEnabled: false,
    accountDisabled: false,
    accountLocked: false,
    inaccessibleBand: "1-6m",
    priorAttemptsFailed: false,
    securityNotificationsFound: false,
    profileOutcome: "NOT_CHECKED",
    alternativeVerificationAvailable: false,
  });
  const router = useRouter();
  const [submitted, setSubmitted] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [done, setDone] = useState<number[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");

  const set = <K extends keyof RecoveryFacts>(k: K, v: RecoveryFacts[K]) => setFacts((f) => ({ ...f, [k]: v }));

  const assessment = useMemo(() => buildAssessment(facts), [facts]);
  const plan = useMemo(() => buildPlan(facts), [facts]);
  const next = useMemo(() => recommendNext(plan, done), [plan, done]);

  const validateAndSubmit = () => {
    if (facts.originalEmail && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(facts.originalEmail)) {
      setEmailError("Please enter a valid email address.");
      return;
    }
    setEmailError("");
    setSubmitted(true);
  };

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

  if (facts.platform === "facebook") {
    return (
      <div className="card p-6">
        <p className="text-sm text-ink-dim">Facebook has a dedicated workspace with extra investigation steps.</p>
        <Link href="/dashboard/facebook" className="btn-gold px-4 py-2 text-sm inline-block mt-3">Open Facebook Recovery →</Link>
        <button className="btn-ghost px-4 py-2 text-sm inline-block mt-3 ml-2" onClick={() => set("platform", "instagram")}>Investigate another platform</button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="card p-6">
        <h2 className="font-semibold text-gold-300 mb-4">Tell us what happened</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-ink-dim">Affected platform</label>
            <select className="input mt-1" value={facts.platform} onChange={(e) => set("platform", e.target.value)}>
              {PLATFORMS.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm text-ink-dim">Your original email (optional)</label>
            <input className="input mt-1" value={facts.originalEmail} onChange={(e) => set("originalEmail", e.target.value)} placeholder="you@example.com" />
            {emailError && <p className="text-danger text-xs mt-1">{emailError}</p>}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-x-8 mt-4">
          {WHAT.map((w) => (
            <label key={w.key} className="flex items-center gap-2 py-1.5 text-sm text-ink-dim cursor-pointer">
              <input type="checkbox" className="accent-[var(--gold-500)]" checked={facts[w.key] as boolean} onChange={(e) => set(w.key, e.target.checked as never)} />
              {w.label}
            </label>
          ))}
          <label className="flex items-center gap-2 py-1.5 text-sm text-ink-dim cursor-pointer">
            <input type="checkbox" className="accent-[var(--gold-500)]" checked={facts.originalEmailAccessible} onChange={(e) => set("originalEmailAccessible", e.target.checked)} />
            I can access my original email
          </label>
        </div>

        <div className="mt-4 max-w-xs">
          <label className="text-sm text-ink-dim">How long inaccessible?</label>
          <select className="input mt-1" value={facts.inaccessibleBand} onChange={(e) => set("inaccessibleBand", e.target.value as InaccessibleBand)}>
            {BANDS.map((b) => <option key={b.v} value={b.v}>{b.label}</option>)}
          </select>
        </div>

        <button className="btn-gold px-5 py-2 mt-5" onClick={validateAndSubmit}>Generate assessment & plan</button>
      </section>

      {submitted && (
        <>
          <section className="card p-6">
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-semibold text-gold-300">Assessment</h2>
              <span className="text-sm">Difficulty: <strong>{assessment.likelihood}</strong></span>
            </div>
            <p className="text-sm text-ink-dim mb-4">{assessment.summary}</p>
            <div className="space-y-2">
              {assessment.factors.map((f, i) => (
                <div key={i} className="flex items-start justify-between gap-3 text-sm border-t border-[var(--line)] pt-2">
                  <div><div className="text-ink">{f.label}</div><div className="text-ink-dim">{f.value}</div></div>
                  <span className={CLASS_BADGE[f.classification]}>{CLASS_LABEL[f.classification]}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="card p-6">
            <div className="flex items-center justify-between mb-1">
              <h2 className="font-semibold text-gold-300">Recovery plan</h2>
              <button onClick={saveCase} disabled={saving} className="btn-gold px-4 py-2 text-sm">
                {saving ? "Saving…" : "Save as case"}
              </button>
            </div>
            {saveMsg && <p className="text-danger text-sm mb-2">{saveMsg}</p>}
            {next && <p className="text-sm text-ink-dim mb-4">Next: <strong className="text-gold-300">Step {next.stepNumber} — {next.action}</strong></p>}
            <ol className="space-y-3">
              {plan.steps.map((s) => (
                <li key={s.stepNumber} className="rounded-xl border border-[var(--line)] p-4">
                  <div className="flex items-start gap-3">
                    <input type="checkbox" className="mt-1 accent-[var(--gold-500)]" checked={done.includes(s.stepNumber)} onChange={() => setDone((d) => d.includes(s.stepNumber) ? d.filter((x) => x !== s.stepNumber) : [...d, s.stepNumber])} />
                    <div>
                      <div className="font-medium text-ink">{s.stepNumber}. {s.action}</div>
                      <p className="text-sm text-ink-dim mt-1">{s.instructions}</p>
                      <p className="text-xs text-ink-dim mt-2"><span className="text-gold-300">Why:</span> {s.reason}</p>
                      {s.officialUrl && <a href={s.officialUrl} target="_blank" rel="noopener noreferrer" className="text-xs inline-block mt-2">Official link ↗</a>}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </>
      )}
    </div>
  );
}
