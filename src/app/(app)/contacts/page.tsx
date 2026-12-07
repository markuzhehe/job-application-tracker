import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";

export default async function ContactsPage() {
  const userId = await requireUserId();
  const contacts = await prisma.contact.findMany({
    where: { userId },
    include: { company: { select: { name: true } } },
    orderBy: { name: "asc" },
  });

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Contacts</h1>
          <p>People tied to your companies.</p>
        </div>
        <Link className="btn btn-primary" href="/contacts/new">
          New contact
        </Link>
      </div>

      <section className="panel">
        {contacts.length === 0 ? (
          <p className="empty">
            No contacts yet. <Link href="/contacts/new">Create one</Link>.
          </p>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Company</th>
                  <th>Role</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {contacts.map((contact) => (
                  <tr key={contact.id}>
                    <td>
                      <Link
                        className="table-link"
                        href={`/contacts/${contact.id}`}
                      >
                        {contact.name}
                      </Link>
                    </td>
                    <td>{contact.company.name}</td>
                    <td className="muted">{contact.role ?? "—"}</td>
                    <td className="muted">{contact.email ?? "—"}</td>
                    <td className="muted">{contact.phone ?? "—"}</td>
                    <td>
                      <Link
                        className="btn btn-ghost"
                        href={`/contacts/${contact.id}/edit`}
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
