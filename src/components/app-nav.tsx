import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/applications", label: "Applications" },
  { href: "/companies", label: "Companies" },
  { href: "/contacts", label: "Contacts" },
];

export function AppNav({ email }: { email?: string | null }) {
  return (
    <header className="app-header">
      <div className="app-brand">
        <Link href="/dashboard">Job Tracker</Link>
      </div>
      <nav className="app-nav" aria-label="Main">
        {links.map((link) => (
          <Link key={link.href} href={link.href}>
            {link.label}
          </Link>
        ))}
      </nav>
      <div className="app-user">
        {email ? <span className="muted">{email}</span> : null}
        <form action={logoutAction}>
          <button type="submit" className="btn btn-ghost">
            Sign out
          </button>
        </form>
      </div>
    </header>
  );
}
