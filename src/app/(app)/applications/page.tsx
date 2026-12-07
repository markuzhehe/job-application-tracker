import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import { isTerminalStatus } from "@/lib/status-workflow";

export default async function ApplicationsPage() {
  const userId = await requireUserId();
  const applications = await prisma.application.findMany({
    where: { userId },
    include: {
      company: { select: { name: true } },
      contact: { select: { name: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Applications</h1>
          <p>
            Strict path: Draft → Applied → Screening → Interviewing → Offer →
            Accepted | Rejected | Withdrawn
          </p>
        </div>
        <Link className="btn btn-primary" href="/applications/new">
          New application
        </Link>
      </div>

      <section className="panel">
        {applications.length === 0 ? (
          <p className="empty">
            No applications yet.{" "}
            <Link href="/applications/new">Create one</Link>.
          </p>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Role</th>
                  <th>Company</th>
                  <th>Contact</th>
                  <th>Status</th>
                  <th>Applied</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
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
                    <td>{app.contact?.name ?? "—"}</td>
                    <td>
                      <span className="badge">{app.status}</span>
                      {isTerminalStatus(app.status) ? (
                        <span className="muted"> · terminal</span>
                      ) : null}
                    </td>
                    <td className="muted">
                      {app.appliedAt
                        ? app.appliedAt.toLocaleDateString()
                        : "—"}
                    </td>
                    <td>
                      <Link
                        className="btn btn-ghost"
                        href={`/applications/${app.id}`}
                      >
                        Open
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
