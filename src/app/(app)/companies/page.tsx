import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";

export default async function CompaniesPage() {
  const userId = await requireUserId();
  const companies = await prisma.company.findMany({
    where: { userId },
    orderBy: { name: "asc" },
    include: {
      _count: { select: { applications: true, contacts: true } },
    },
  });

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Companies</h1>
          <p>User-owned companies used as application identity.</p>
        </div>
        <Link className="btn btn-primary" href="/companies/new">
          New company
        </Link>
      </div>

      <section className="panel">
        {companies.length === 0 ? (
          <p className="empty">
            No companies yet. <Link href="/companies/new">Create one</Link>.
          </p>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Website</th>
                  <th>Applications</th>
                  <th>Contacts</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {companies.map((company) => (
                  <tr key={company.id}>
                    <td>
                      <Link
                        className="table-link"
                        href={`/companies/${company.id}`}
                      >
                        {company.name}
                      </Link>
                    </td>
                    <td className="muted">{company.website ?? "—"}</td>
                    <td>{company._count.applications}</td>
                    <td>{company._count.contacts}</td>
                    <td>
                      <Link
                        className="btn btn-ghost"
                        href={`/companies/${company.id}/edit`}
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
