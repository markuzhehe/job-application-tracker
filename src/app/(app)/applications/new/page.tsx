import Link from "next/link";
import { createApplicationAction } from "@/app/actions/applications";
import { CreateForm } from "@/components/create-form";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";

export default async function NewApplicationPage() {
  const userId = await requireUserId();
  const [companies, contacts] = await Promise.all([
    prisma.company.findMany({
      where: { userId },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.contact.findMany({
      where: { userId },
      orderBy: { name: "asc" },
      select: { id: true, name: true, companyId: true },
    }),
  ]);

  return (
    <>
      <div className="page-header">
        <div>
          <h1>New application</h1>
          <p>Creates a Draft application owned by your account.</p>
        </div>
        <Link className="btn btn-secondary" href="/applications">
          Back
        </Link>
      </div>

      <section className="panel">
        {companies.length === 0 ? (
          <p className="empty">
            Add a <Link href="/companies/new">company</Link> before creating an
            application.
          </p>
        ) : (
          <CreateForm
            action={createApplicationAction}
            submitLabel="Create application"
          >
            <label className="field">
              <span>Company</span>
              <select name="companyId" required defaultValue="">
                <option value="" disabled>
                  Select company
                </option>
                {companies.map((company) => (
                  <option key={company.id} value={company.id}>
                    {company.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Contact (optional)</span>
              <select name="contactId" defaultValue="">
                <option value="">None</option>
                {contacts.map((contact) => (
                  <option key={contact.id} value={contact.id}>
                    {contact.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Role title</span>
              <input name="roleTitle" required maxLength={200} />
            </label>

            <label className="field">
              <span>Source</span>
              <input name="source" maxLength={200} placeholder="LinkedIn, referral…" />
            </label>

            <label className="field">
              <span>Notes</span>
              <textarea name="notes" maxLength={5000} />
            </label>
          </CreateForm>
        )}
      </section>
    </>
  );
}
