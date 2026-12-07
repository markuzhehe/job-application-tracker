import Link from "next/link";
import { loginAction } from "@/app/actions/auth";
import { AuthForm } from "@/components/auth-form";

export default function LoginPage() {
  return (
    <main className="auth-page">
      <div className="auth-card">
        <h1>Sign in</h1>
        <p className="lede">Track applications with your account.</p>
        <AuthForm action={loginAction} submitLabel="Sign in" />
        <p className="muted" style={{ marginTop: "1rem" }}>
          No account? <Link href="/register">Create one</Link>
        </p>
      </div>
    </main>
  );
}
