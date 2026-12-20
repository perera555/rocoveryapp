import InvestigateWorkspace from "./InvestigateWorkspace";

export const metadata = { title: "Smart Email Investigation — ACCOUNTRESCUE AI" };

export default function InvestigatePage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Smart Email Investigation</h1>
        <p className="text-ink-dim mt-1">
          Enter your email, choose the platform, and tell us what happened. We separate verified evidence from what
          is only reported — and never conclude an account is stolen from an email address alone.
        </p>
      </div>
      <InvestigateWorkspace />
    </div>
  );
}
