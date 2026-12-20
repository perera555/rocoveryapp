"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error ?? `Server error (${res.status}). Is the database connected?`);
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
        <label className="text-sm text-ink-dim">Email</label>
        <input className="input mt-1" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
      </div>
      <div>
        <label className="text-sm text-ink-dim">Password</label>
        <input className="input mt-1" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
      </div>
      {error && <p className="text-danger text-sm">{error}</p>}
      <button className="btn-gold w-full py-2.5" disabled={loading}>{loading ? "Logging in…" : "Log in"}</button>
      <p className="text-sm text-ink-dim text-center">New here? <Link href="/register">Create an account</Link></p>
    </form>
  );
}
