import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteCompanyAction } from "@/app/actions/companies";
import { ConfirmDeleteForm } from "@/components/confirm-delete-form";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function CompanyDetailPage({ params }: PageProps) {
  const userId = await requireUserId();
  const { id } = await params;

  const company = await prisma.company.findFirst({
    where: { id, userId },
    include: {
      contacts: { orderBy: { name: "asc" }, select: { id: true, name: true, role: true } },
      applications: {
        orderBy: { updatedAt: "desc" },
        select: { id: true, roleTitle: true, status: true },
      },
    },
  });

  if (!company) {
    notFound();
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>{company.name}</h1>
          <p className="muted">{company.website ?? "No website"}</p>
        </div>
        <div className="actions-row">
          <Link
            className="btn btn-secondary"
            href={`/companies/${company.id}/edit`}
          >
            Edit
          </Link>
          <Link className="btn btn-ghost" href="/companies">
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
                <dt>Website</dt>
                <dd>
                  {company.website ? (
                    <a href={company.website} target="_blank" rel="noreferrer">
                      {company.website}
                    </a>
                  ) : (
                    "—"
                  )}
                </dd>
              </div>
              <div className="detail-item">
                <dt>Applications</dt>
                <dd>{company.applications.length}</dd>
              </div>
              <div className="detail-item">
                <dt>Contacts</dt>
                <dd>{company.contacts.length}</dd>
              </div>
            </dl>
            {company.notes ? (
              <div style={{ marginTop: "1rem" }}>
                <h3 className="section-title">Notes</h3>
                <p style={{ whiteSpace: "pre-wrap", margin: 0 }}>
                  {company.notes}
                </p>
              </div>
            ) : null}
          </section>

          <section className="panel">
            <h2 className="section-title">Applications</h2>
            {company.applications.length === 0 ? (
              <p className="empty">No applications for this company.</p>
            ) : (
              <ul style={{ margin: 0, paddingLeft: "1.1rem" }}>
                {company.applications.map((app) => (
                  <li key={app.id}>
                    <Link href={`/applications/${app.id}`}>{app.roleTitle}</Link>
                    {" · "}
                    <span className="badge">{app.status}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="panel">
            <h2 className="section-title">Contacts</h2>
            {company.contacts.length === 0 ? (
              <p className="empty">No contacts yet.</p>
            ) : (
              <ul style={{ margin: 0, paddingLeft: "1.1rem" }}>
                {company.contacts.map((contact) => (
                  <li key={contact.id}>
                    <Link href={`/contacts/${contact.id}`}>{contact.name}</Link>
                    {contact.role ? ` · ${contact.role}` : null}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <ConfirmDeleteForm
          id={company.id}
          action={deleteCompanyAction}
          label="Delete company"
          warning="Delete is blocked while applications still reference this company."
        />
      </div>
    </>
  );
}
