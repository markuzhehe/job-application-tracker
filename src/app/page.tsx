import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

/**
 * Public root route. Prefer redirect when session lookup works; fall back to a
 * simple sign-in link if auth is misconfigured so `/` never hard-404s in-app.
 */
export default async function HomePage() {
  try {
    const session = await auth();
    redirect(session?.user?.id ? "/dashboard" : "/login");
  } catch {
    return (
      <main className="auth-page">
        <div className="auth-card">
          <h1>Job Application Tracker</h1>
          <p className="lede">
            Sign in to continue. If this is a fresh Vercel deploy, confirm
            Production env vars and that the latest <code>main</code> deployment
            succeeded.
          </p>
          <div className="actions-row">
            <Link className="btn btn-primary" href="/login">
              Sign in
            </Link>
            <Link className="btn btn-secondary" href="/register">
              Create account
            </Link>
          </div>
        </div>
      </main>
    );
  }
}
