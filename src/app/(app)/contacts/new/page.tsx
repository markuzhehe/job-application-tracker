import Link from "next/link";
import { createContactAction } from "@/app/actions/contacts";
import { CreateForm } from "@/components/create-form";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";

export default async function NewContactPage() {
  const userId = await requireUserId();
  const companies = await prisma.company.findMany({
    where: { userId },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <>
      <div className="page-header">
        <div>
          <h1>New contact</h1>
          <p>Contacts belong to a company you own.</p>
        </div>
        <Link className="btn btn-secondary" href="/contacts">
          Back
        </Link>
      </div>

      <section className="panel">
        {companies.length === 0 ? (
          <p className="empty">
            Add a <Link href="/companies/new">company</Link> first.
          </p>
        ) : (
          <CreateForm action={createContactAction} submitLabel="Create contact">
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
              <span>Name</span>
              <input name="name" required maxLength={200} />
            </label>
            <label className="field">
              <span>Email</span>
              <input name="email" type="email" />
            </label>
            <label className="field">
              <span>Phone</span>
              <input name="phone" maxLength={50} />
            </label>
            <label className="field">
              <span>Role</span>
              <input name="role" maxLength={200} placeholder="Recruiter, HM…" />
            </label>
          </CreateForm>
        )}
      </section>
    </>
  );
}
