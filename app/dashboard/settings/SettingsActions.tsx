"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SettingsActions() {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [msg, setMsg] = useState("");

  const del = async () => {
    setMsg("");
    const res = await fetch("/api/account/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirm: confirmText }),
    });
    if (res.ok) {
      router.push("/");
    } else {
      const d = await res.json().catch(() => ({}));
      setMsg(d.error ?? "Could not delete account");
    }
  };

  return (
    <div className="space-y-4">
      <div className="card p-5">
        <h2 className="font-semibold text-gold-300 mb-1">Export your data</h2>
        <p className="text-ink-dim text-sm mb-3">Download everything we hold about you as JSON (no passwords or tokens).</p>
        <a href="/api/account/export" className="btn-ghost px-4 py-2 text-sm inline-block">Download my data</a>
      </div>

      <div className="card p-5 border border-[rgba(255,107,107,0.3)]">
        <h2 className="font-semibold text-danger mb-1">Delete account</h2>
        <p className="text-ink-dim text-sm mb-3">Permanently removes your account and all recovery data. This cannot be undone.</p>
        {!confirming ? (
          <button className="btn-ghost px-4 py-2 text-sm" onClick={() => setConfirming(true)}>Delete my account…</button>
        ) : (
          <div className="space-y-2">
            <p className="text-sm text-ink-dim">Type <strong className="text-danger">DELETE</strong> to confirm.</p>
            <input className="input max-w-xs" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} />
            <div className="flex gap-2">
              <button className="btn-ghost px-4 py-2 text-sm text-danger" onClick={del} disabled={confirmText !== "DELETE"}>Confirm delete</button>
              <button className="btn-ghost px-4 py-2 text-sm" onClick={() => { setConfirming(false); setConfirmText(""); }}>Cancel</button>
            </div>
          </div>
        )}
        {msg && <p className="text-danger text-sm mt-2">{msg}</p>}
      </div>
    </div>
  );
}
