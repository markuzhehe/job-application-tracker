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
          <p>User-owned company records used as application identity.</p>
        </div>
        <Link className="btn btn-primary" href="/companies/new">
          New company
        </Link>
      </div>

      <section className="panel">
        {companies.length === 0 ? (
          <p className="empty">No companies yet.</p>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Website</th>
                  <th>Applications</th>
                  <th>Contacts</th>
                </tr>
              </thead>
              <tbody>
                {companies.map((company) => (
                  <tr key={company.id}>
                    <td>{company.name}</td>
                    <td className="muted">{company.website ?? "—"}</td>
                    <td>{company._count.applications}</td>
                    <td>{company._count.contacts}</td>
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
