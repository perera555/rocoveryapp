import Link from "next/link";
import { getSessionUser, type SessionUser } from "@/lib/auth/session";
import type { ReactNode } from "react";

/** Server component that gates content behind a session. Render it inside a
 *  <Suspense> boundary (required under cacheComponents, since it reads cookies). */
export default async function Protected({
  children,
}: {
  children: (user: SessionUser) => ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) {
    return (
      <div className="card p-8 text-center">
        <h2 className="font-semibold text-gold-300 mb-2">Please log in</h2>
        <p className="text-ink-dim text-sm mb-4">This area holds your private recovery data.</p>
        <div className="flex gap-3 justify-center">
          <Link href="/login" className="btn-gold px-4 py-2 text-sm">Log in</Link>
          <Link href="/register" className="btn-ghost px-4 py-2 text-sm">Create account</Link>
        </div>
      </div>
    );
  }
  return <>{children(user)}</>;
}
