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

  return (
    <>
      {firstIncomplete ? (
        <p className="text-sm text-ink-dim mb-4">Next: <strong className="text-gold-300">Step {firstIncomplete.stepNumber} — {firstIncomplete.action}</strong></p>
      ) : (
        <p className="text-sm text-ok mb-4">All steps complete.</p>
      )}
      <ol className="space-y-3">
        {steps.map((s) => {
          const done = state[s.id] === "DONE";
          return (
            <li key={s.id} className={`rounded-xl border p-4 ${done ? "border-ok/40" : "border-[var(--line)]"}`}>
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
