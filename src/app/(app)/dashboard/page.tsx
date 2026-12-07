import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";

export default async function DashboardPage() {
  const userId = await requireUserId();

  const [applicationCount, companyCount, contactCount, byStatus, recent] =
    await Promise.all([
      prisma.application.count({ where: { userId } }),
      prisma.company.count({ where: { userId } }),
      prisma.contact.count({ where: { userId } }),
      prisma.application.groupBy({
        by: ["status"],
        where: { userId },
        _count: { _all: true },
      }),
      prisma.application.findMany({
        where: { userId },
        include: { company: { select: { name: true } } },
        orderBy: { updatedAt: "desc" },
        take: 5,
      }),
    ]);

  const statusMap = Object.fromEntries(
    byStatus.map((row) => [row.status, row._count._all]),
  );

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Your owned applications, companies, and contacts.</p>
        </div>
        <div className="actions-row">
          <Link className="btn btn-primary" href="/applications/new">
            New application
          </Link>
          <Link className="btn btn-secondary" href="/companies/new">
            New company
          </Link>
        </div>
      </div>

      <section className="stats" aria-label="Totals">
        <div className="stat">
          <strong>{applicationCount}</strong>
          <span>Applications</span>
        </div>
        <div className="stat">
          <strong>{companyCount}</strong>
          <span>Companies</span>
        </div>
        <div className="stat">
          <strong>{contactCount}</strong>
          <span>Contacts</span>
        </div>
        <div className="stat">
          <strong>{statusMap.Interviewing ?? 0}</strong>
          <span>Interviewing</span>
        </div>
      </section>

      <section className="panel" style={{ marginTop: "1rem" }}>
        <h2 style={{ marginTop: 0, fontSize: "1.1rem" }}>Recent applications</h2>
        {recent.length === 0 ? (
          <p className="empty">
            No applications yet. Create a company, then add an application.
          </p>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Role</th>
                  <th>Company</th>
                  <th>Status</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((app) => (
                  <tr key={app.id}>
                    <td>
                      <Link
                        className="table-link"
                        href={`/applications/${app.id}`}
                      >
                        {app.roleTitle}
                      </Link>
                    </td>
                    <td>{app.company.name}</td>
                    <td>
                      <span className="badge">{app.status}</span>
                    </td>
                    <td className="muted">
                      {app.updatedAt.toLocaleDateString()}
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
