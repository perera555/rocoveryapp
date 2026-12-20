import AssistantChat from "./AssistantChat";

export const metadata = { title: "AI Recovery Assistant — ACCOUNTRESCUE AI" };

export default function AssistantPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">AI Recovery Assistant</h1>
        <p className="text-ink-dim mt-1">Describe what happened in your own words. The assistant classifies your situation and points you to the right plan. (Rules-based — no data leaves your browser.)</p>
      </div>
      <AssistantChat />
    </div>
  );
}
