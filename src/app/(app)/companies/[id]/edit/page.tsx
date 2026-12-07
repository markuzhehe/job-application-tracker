import Link from "next/link";
import { notFound } from "next/navigation";
import { updateCompanyAction } from "@/app/actions/companies";
import { CreateForm } from "@/components/create-form";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditCompanyPage({ params }: PageProps) {
  const userId = await requireUserId();
  const { id } = await params;
  const company = await prisma.company.findFirst({ where: { id, userId } });
  if (!company) {
    notFound();
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Edit company</h1>
          <p>{company.name}</p>
        </div>
        <Link className="btn btn-secondary" href={`/companies/${company.id}`}>
          Back
        </Link>
      </div>

      <section className="panel">
        <CreateForm action={updateCompanyAction} submitLabel="Save changes">
          <input type="hidden" name="id" value={company.id} />
          <label className="field">
            <span>Name</span>
            <input
              name="name"
              required
              maxLength={200}
              defaultValue={company.name}
            />
          </label>
          <label className="field">
            <span>Website</span>
            <input
              name="website"
              type="url"
              placeholder="https://example.com"
              defaultValue={company.website ?? ""}
            />
          </label>
          <label className="field">
            <span>Notes</span>
            <textarea
              name="notes"
              maxLength={5000}
              defaultValue={company.notes ?? ""}
            />
          </label>
        </CreateForm>
      </section>
    </>
  );
}
