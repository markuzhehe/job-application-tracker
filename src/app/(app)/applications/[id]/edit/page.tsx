import Link from "next/link";
import { notFound } from "next/navigation";
import { updateApplicationAction } from "@/app/actions/applications";
import { ApplicationFormFields } from "@/components/application-form-fields";
import { CreateForm } from "@/components/create-form";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditApplicationPage({ params }: PageProps) {
  const userId = await requireUserId();
  const { id } = await params;

  const [application, companies, contacts] = await Promise.all([
    prisma.application.findFirst({ where: { id, userId } }),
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

  if (!application) {
    notFound();
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Edit application</h1>
          <p>
            Status stays <span className="badge">{application.status}</span> —
            use the detail page to advance the workflow.
          </p>
        </div>
        <Link
          className="btn btn-secondary"
          href={`/applications/${application.id}`}
        >
          Back
        </Link>
      </div>

      <section className="panel">
        <CreateForm
          action={updateApplicationAction}
          submitLabel="Save changes"
        >
          <input type="hidden" name="id" value={application.id} />
          <ApplicationFormFields
            companies={companies}
            contacts={contacts}
            defaults={{
              companyId: application.companyId,
              contactId: application.contactId,
              roleTitle: application.roleTitle,
              source: application.source,
              notes: application.notes,
            }}
          />
        </CreateForm>
      </section>
    </>
  );
}
