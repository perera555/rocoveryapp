"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const STATUSES = [
  "DRAFT", "INVESTIGATION", "READY_FOR_RECOVERY", "SUBMITTED_BY_USER",
  "AWAITING_RESPONSE", "VERIFICATION_REQUIRED", "RECOVERED", "UNSUCCESSFUL", "CLOSED",
];

export default function CaseStatusControl({ caseId, status }: { caseId: string; status: string }) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  const [saving, setSaving] = useState(false);

  const change = async (next: string) => {
    // Submitting requires explicit confirmation (never auto-submitted).
    let confirmSubmit = false;
    if (next === "SUBMITTED_BY_USER") {
      confirmSubmit = window.confirm(
        "Confirm that YOU have submitted this request to the platform. This app never submits on your behalf."
      );
      if (!confirmSubmit) return;
    }
    setSaving(true);
    const prev = value;
    setValue(next);
    try {
      const res = await fetch(`/api/cases/${caseId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next, confirmSubmit }),
      });
      if (!res.ok) setValue(prev);
      else router.refresh();
    } catch {
      setValue(prev);
    } finally {
      setSaving(false);
    }
  };

  return (
    <select className="input w-auto py-2 text-sm" value={value} disabled={saving} onChange={(e) => change(e.target.value)}>
      {STATUSES.map((s) => (
        <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
      ))}
    </select>
  );
}
