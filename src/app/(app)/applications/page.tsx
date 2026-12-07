import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";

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
            Status workflow UI comes later. New applications start as{" "}
            <strong>Draft</strong>.
          </p>
        </div>
        <Link className="btn btn-primary" href="/applications/new">
          New application
        </Link>
      </div>

      <section className="panel">
        {applications.length === 0 ? (
          <p className="empty">No applications yet.</p>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Role</th>
                  <th>Company</th>
                  <th>Contact</th>
                  <th>Status</th>
                  <th>Source</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app.id}>
                    <td>{app.roleTitle}</td>
                    <td>{app.company.name}</td>
                    <td>{app.contact?.name ?? "—"}</td>
                    <td>
                      <span className="badge">{app.status}</span>
                    </td>
                    <td className="muted">{app.source ?? "—"}</td>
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
