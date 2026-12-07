import Link from "next/link";
import { registerAction } from "@/app/actions/auth";
import { AuthForm } from "@/components/auth-form";

export default function RegisterPage() {
  return (
    <main className="auth-page">
      <div className="auth-card">
        <h1>Create account</h1>
        <p className="lede">
          Passwords are salted and hashed with bcrypt before storage.
        </p>
        <AuthForm action={registerAction} submitLabel="Register" showName />
        <p className="muted" style={{ marginTop: "1rem" }}>
          Already registered? <Link href="/login">Sign in</Link>
        </p>
      </div>
    </main>
  );
}
