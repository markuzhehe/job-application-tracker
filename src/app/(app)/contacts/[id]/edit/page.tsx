import Link from "next/link";
import { notFound } from "next/navigation";
import { updateContactAction } from "@/app/actions/contacts";
import { CreateForm } from "@/components/create-form";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditContactPage({ params }: PageProps) {
  const userId = await requireUserId();
  const { id } = await params;

  const [contact, companies] = await Promise.all([
    prisma.contact.findFirst({ where: { id, userId } }),
    prisma.company.findMany({
      where: { userId },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  if (!contact) {
    notFound();
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Edit contact</h1>
          <p>{contact.name}</p>
        </div>
        <Link className="btn btn-secondary" href={`/contacts/${contact.id}`}>
          Back
        </Link>
      </div>

      <section className="panel">
        <CreateForm action={updateContactAction} submitLabel="Save changes">
          <input type="hidden" name="id" value={contact.id} />
          <label className="field">
            <span>Company</span>
            <select name="companyId" required defaultValue={contact.companyId}>
              {companies.map((company) => (
                <option key={company.id} value={company.id}>
                  {company.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Name</span>
            <input
              name="name"
              required
              maxLength={200}
              defaultValue={contact.name}
            />
          </label>
          <label className="field">
            <span>Email</span>
            <input
              name="email"
              type="email"
              defaultValue={contact.email ?? ""}
            />
          </label>
          <label className="field">
            <span>Phone</span>
            <input
              name="phone"
              maxLength={50}
              defaultValue={contact.phone ?? ""}
            />
          </label>
          <label className="field">
            <span>Role</span>
            <input
              name="role"
              maxLength={200}
              defaultValue={contact.role ?? ""}
            />
          </label>
        </CreateForm>
      </section>
    </>
  );
}
