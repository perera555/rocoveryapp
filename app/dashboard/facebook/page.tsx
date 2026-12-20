import FacebookWorkspace from "./FacebookWorkspace";

export const metadata = { title: "Facebook Recovery — ACCOUNTRESCUE AI" };

export default function FacebookPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Facebook Recovery</h1>
        <p className="text-ink-dim mt-1">
          Investigate a compromised or long-lost Facebook account and follow the official recovery path —
          including the case where codes go to an unfamiliar email.
        </p>
      </div>
      <FacebookWorkspace />
    </div>
  );
}
