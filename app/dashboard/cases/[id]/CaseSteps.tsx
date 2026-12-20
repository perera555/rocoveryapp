"use client";

import { useState } from "react";

interface Step {
  id: string;
  stepNumber: number;
  action: string;
  instructions: string;
  reason: string;
  officialUrl: string | null;
  status: string;
}

export default function CaseSteps({ steps }: { steps: Step[] }) {
  const [state, setState] = useState<Record<string, string>>(
    Object.fromEntries(steps.map((s) => [s.id, s.status]))
  );
  const [saving, setSaving] = useState<string | null>(null);

  const toggle = async (id: string) => {
    const nextStatus = state[id] === "DONE" ? "PENDING" : "DONE";
    setState((s) => ({ ...s, [id]: nextStatus }));
    setSaving(id);
    try {
      await fetch(`/api/steps/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
    } catch {
      // revert on failure
      setState((s) => ({ ...s, [id]: nextStatus === "DONE" ? "PENDING" : "DONE" }));
    } finally {
      setSaving(null);
    }
  };

  const firstIncomplete = steps.find((s) => state[s.id] !== "DONE");
  const primaryUrl = steps.find((s) => s.officialUrl)?.officialUrl ?? "https://www.facebook.com/hacked";

  const goToStep = (id: string) => {
    const el = document.getElementById(`step-${id}`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
    el?.classList.add("ring-2", "ring-[var(--gold-500)]");
    setTimeout(() => el?.classList.remove("ring-2", "ring-[var(--gold-500)]"), 1600);
  };

  return (
    <>
      {firstIncomplete ? (
        <div className="rounded-xl border border-[var(--gold-500)] bg-[rgba(212,175,55,0.08)] p-4 mb-5">
          <div className="text-xs uppercase tracking-wider text-gold-300 font-semibold">👉 Do this next</div>
          <div className="font-medium text-ink mt-1">Step {firstIncomplete.stepNumber} — {firstIncomplete.action}</div>
          <p className="text-sm text-ink-dim mt-1">{firstIncomplete.instructions}</p>
          <div className="flex flex-wrap gap-2 mt-3">
            {firstIncomplete.officialUrl && (
              <a href={firstIncomplete.officialUrl} target="_blank" rel="noopener noreferrer" className="btn-gold px-4 py-2 text-sm no-underline">
                Open the official page ↗
              </a>
            )}
            <button onClick={() => goToStep(firstIncomplete.id)} className="btn-ghost px-4 py-2 text-sm">Show me this step</button>
            <button onClick={() => toggle(firstIncomplete.id)} disabled={saving === firstIncomplete.id} className="btn-ghost px-4 py-2 text-sm">
              {saving === firstIncomplete.id ? "Saving…" : "I've done this ✓"}
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-ok/50 bg-[rgba(62,207,142,0.08)] p-4 mb-5">
          <div className="text-xs uppercase tracking-wider text-ok font-semibold">✅ Checklist complete — what to do next</div>
          <ol className="text-sm text-ink-dim mt-2 list-decimal pl-5 space-y-1">
            <li>Go to Facebook&apos;s official recovery page and submit your identity appeal with the evidence you gathered.</li>
            <li>After you actually submit it, change the case status (top-right dropdown) to <strong className="text-ink">Submitted by you</strong>.</li>
            <li>Then set <strong className="text-ink">Awaiting response</strong> while Facebook reviews, and update it as they reply.</li>
          </ol>
          <a href={primaryUrl} target="_blank" rel="noopener noreferrer" className="btn-gold px-4 py-2 text-sm no-underline inline-block mt-3">
            Open Facebook recovery ↗
          </a>
        </div>
      )}
      <ol className="space-y-3">
        {steps.map((s) => {
          const done = state[s.id] === "DONE";
          return (
            <li key={s.id} id={`step-${s.id}`} className={`rounded-xl border p-4 transition-shadow ${done ? "border-ok/40" : "border-[var(--line)]"}`}>
              <div className="flex items-start gap-3">
                <span className={`mt-0.5 flex items-center justify-center w-7 h-7 rounded-full text-sm font-semibold shrink-0 ${done ? "bg-ok text-navy-950" : "bg-navy-700 text-ink-dim"}`}>
                  {done ? "✓" : s.stepNumber}
                </span>
                <div className="flex-1">
                  <div className={`font-medium ${done ? "text-ink-dim line-through" : "text-ink"}`}>{s.action}</div>
                  <p className="text-sm text-ink-dim mt-1">{s.instructions}</p>
                  <p className="text-xs text-ink-dim mt-2"><span className="text-gold-300">Why:</span> {s.reason}</p>
                  <div className="flex items-center gap-3 mt-3">
                    <button
                      onClick={() => toggle(s.id)}
                      disabled={saving === s.id}
                      className={done ? "btn-ghost px-3 py-1.5 text-xs" : "btn-gold px-3 py-1.5 text-xs"}
                    >
                      {saving === s.id ? "Saving…" : done ? "✓ Done — undo" : "Mark as done"}
                    </button>
                    {s.officialUrl && <a href={s.officialUrl} target="_blank" rel="noopener noreferrer" className="text-xs">Official link ↗</a>}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}
