import LoginForm from "./LoginForm";

export const metadata = { title: "Log in — ACCOUNTRESCUE AI" };

export default function LoginPage() {
  return (
    <main className="flex-1 flex items-center justify-center p-6">
      <div className="card p-8 w-full max-w-md">
        <h1 className="text-xl font-bold mb-1">Log in</h1>
        <p className="text-ink-dim text-sm mb-6">Welcome back to ACCOUNTRESCUE AI.</p>
        <LoginForm />
      </div>
    </main>
  );
}
