import { Suspense } from "react";
import Protected from "@/components/Protected";
import { prisma } from "@/lib/db";

export const metadata = { title: "Evidence Vault — ACCOUNTRESCUE AI" };

async function Vault({ userId }: { userId: string }) {
  const files = await prisma.evidenceFile.findMany({
    where: { case: { userId } },
    orderBy: { createdAt: "desc" },
    include: { case: true },
  });
  return (
    <>
      <div className="card p-4 border-l-4" style={{ borderLeftColor: "var(--gold-500)" }}>
        <p className="text-sm text-ink-dim">
          Evidence is stored privately and encrypted at rest, scoped to your account, and you can delete any item at
          any time. Hide sensitive fields in screenshots before uploading — never include passwords or full codes.
        </p>
      </div>
      {files.length === 0 ? (
        <div className="card p-8 text-center text-ink-dim mt-4">
          No evidence stored yet. You can attach screenshots and notifications from within a case.
        </div>
      ) : (
        <div className="space-y-2 mt-4">
          {files.map((f) => (
            <div key={f.id} className="card p-4 flex items-center justify-between">
              <div>
                <div className="font-medium text-ink">{f.fileName}</div>
                <div className="text-xs text-ink-dim">{f.mimeType} · {(f.sizeBytes / 1024).toFixed(0)} KB · Case {f.case.caseNumber}</div>
              </div>
              <span className="badge badge-verified">Encrypted</span>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

export default function VaultPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Evidence Vault</h1>
        <p className="text-ink-dim mt-1">Organise screenshots, notifications and correspondence — privately.</p>
      </div>
      <Suspense fallback={<div className="card p-8 text-center text-ink-dim">Loading…</div>}>
        <Protected>{(user) => <Vault userId={user.id} />}</Protected>
      </Suspense>
    </div>
  );
}
