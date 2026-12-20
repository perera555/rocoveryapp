import RegisterForm from "./RegisterForm";

export const metadata = { title: "Create account — ACCOUNTRESCUE AI" };

export default function RegisterPage() {
  return (
    <main className="flex-1 flex items-center justify-center p-6">
      <div className="card p-8 w-full max-w-md">
        <h1 className="text-xl font-bold mb-1">Create your account</h1>
        <p className="text-ink-dim text-sm mb-6">Start a secure recovery case. We never ask for passwords to other services.</p>
        <RegisterForm />
      </div>
    </main>
  );
}
