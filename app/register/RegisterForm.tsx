"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name || undefined, email, password }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(
          data?.issues
            ? Object.values(data.issues).flat().join(" ")
            : data?.error ?? `Server error (${res.status}). Is the database connected?`
        );
        return;
      }
      router.push("/dashboard");
    } catch {
      setError("Could not reach the server. Check that the app and database are running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="text-sm text-ink-dim">Name (optional)</label>
        <input className="input mt-1" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
      </div>
      <div>
        <label className="text-sm text-ink-dim">Email</label>
        <input className="input mt-1" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
      </div>
      <div>
        <label className="text-sm text-ink-dim">Password</label>
        <input className="input mt-1" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
        <p className="text-xs text-ink-dim mt-1">At least 10 characters, with upper, lower and a number.</p>
      </div>
      {error && <p className="text-danger text-sm">{error}</p>}
      <button className="btn-gold w-full py-2.5" disabled={loading}>{loading ? "Creating…" : "Create account"}</button>
      <p className="text-sm text-ink-dim text-center">Already have an account? <Link href="/login">Log in</Link></p>
    </form>
  );
}
