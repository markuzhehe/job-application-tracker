import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteContactAction } from "@/app/actions/contacts";
import { ConfirmDeleteForm } from "@/components/confirm-delete-form";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ContactDetailPage({ params }: PageProps) {
  const userId = await requireUserId();
  const { id } = await params;

  const contact = await prisma.contact.findFirst({
    where: { id, userId },
    include: {
      company: { select: { id: true, name: true } },
      applications: {
        select: { id: true, roleTitle: true, status: true },
        orderBy: { updatedAt: "desc" },
      },
    },
  });

  if (!contact) {
    notFound();
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>{contact.name}</h1>
          <p>
            <Link href={`/companies/${contact.company.id}`}>
              {contact.company.name}
            </Link>
            {contact.role ? ` · ${contact.role}` : null}
          </p>
        </div>
        <div className="actions-row">
          <Link
            className="btn btn-secondary"
            href={`/contacts/${contact.id}/edit`}
          >
            Edit
          </Link>
          <Link className="btn btn-ghost" href="/contacts">
            Back
          </Link>
        </div>
      </div>

      <div className="layout-split">
        <div>
          <section className="panel">
            <h2 className="section-title">Details</h2>
            <dl className="detail-grid">
              <div className="detail-item">
                <dt>Email</dt>
                <dd>{contact.email ?? "—"}</dd>
              </div>
              <div className="detail-item">
                <dt>Phone</dt>
                <dd>{contact.phone ?? "—"}</dd>
              </div>
              <div className="detail-item">
                <dt>Role</dt>
                <dd>{contact.role ?? "—"}</dd>
              </div>
            </dl>
          </section>

          <section className="panel">
            <h2 className="section-title">Linked applications</h2>
            {contact.applications.length === 0 ? (
              <p className="empty">Not linked to any applications.</p>
            ) : (
              <ul style={{ margin: 0, paddingLeft: "1.1rem" }}>
                {contact.applications.map((app) => (
                  <li key={app.id}>
                    <Link href={`/applications/${app.id}`}>{app.roleTitle}</Link>
                    {" · "}
                    <span className="badge">{app.status}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <ConfirmDeleteForm
          id={contact.id}
          action={deleteContactAction}
          label="Delete contact"
          warning="Applications that reference this contact will keep their other fields; the contact link will be cleared."
        />
      </div>
    </>
  );
}
