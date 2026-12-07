import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getDashboardMetrics } from "@/lib/metrics";
import { requireUserId } from "@/lib/session";

function formatAvgDays(value: number | null): string {
  if (value === null) return "—";
  return `${value.toFixed(1)} days`;
}

export default async function DashboardPage() {
  const userId = await requireUserId();

  const [metrics, recent] = await Promise.all([
    getDashboardMetrics(userId),
    prisma.application.findMany({
      where: { userId },
      include: {
        company: { select: { name: true } },
        _count: { select: { interviewLogs: true } },
      },
      orderBy: { updatedAt: "desc" },
      take: 5,
    }),
  ]);

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>
            Ownership-scoped counts, status breakdown, and average time to first
            interview.
          </p>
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
          <strong>{metrics.applicationCount}</strong>
          <span>Applications</span>
        </div>
        <div className="stat">
          <strong>{metrics.companyCount}</strong>
          <span>Companies</span>
        </div>
        <div className="stat">
          <strong>{metrics.contactCount}</strong>
          <span>Contacts</span>
        </div>
        <div className="stat">
          <strong>{metrics.interviewLogCount}</strong>
          <span>Interview logs</span>
        </div>
        <div className="stat">
          <strong>{formatAvgDays(metrics.averageDaysToFirstInterview)}</strong>
          <span>
            Avg to first interview
            {metrics.appsWithFirstInterview
              ? ` (${metrics.appsWithFirstInterview} apps)`
              : ""}
          </span>
        </div>
      </section>

      <section className="panel" style={{ marginTop: "1rem" }}>
        <h2 className="section-title">Applications by status</h2>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Status</th>
                <th>Count</th>
              </tr>
            </thead>
            <tbody>
              {metrics.countsByStatus.map((row) => (
                <tr key={row.status}>
                  <td>
                    <span className="badge">{row.status}</span>
                  </td>
                  <td>{row.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel" style={{ marginTop: "1rem" }}>
        <h2 className="section-title">Recent applications</h2>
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
                  <th>Interviews</th>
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
                    <td>{app._count.interviewLogs}</td>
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
