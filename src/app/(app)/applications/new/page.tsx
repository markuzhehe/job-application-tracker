import Link from "next/link";
import { createApplicationAction } from "@/app/actions/applications";
import { ApplicationFormFields } from "@/components/application-form-fields";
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
          <p>Starts in Draft. Advance status from the detail page.</p>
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
            <ApplicationFormFields
              companies={companies}
              contacts={contacts}
            />
          </CreateForm>
        )}
      </section>
    </>
  );
}
