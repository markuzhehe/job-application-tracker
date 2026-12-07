import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteApplicationAction } from "@/app/actions/applications";
import { ConfirmDeleteForm } from "@/components/confirm-delete-form";
import { InterviewLogForm } from "@/components/interview-log-form";
import { InterviewLogList } from "@/components/interview-log-list";
import { StatusTransitionForm } from "@/components/status-transition-form";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import {
  APPLICATION_STATUSES,
  getAllowedTransitions,
  isTerminalStatus,
} from "@/lib/status-workflow";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ApplicationDetailPage({ params }: PageProps) {
  const userId = await requireUserId();
  const { id } = await params;

  const application = await prisma.application.findFirst({
    where: { id, userId },
    include: {
      company: { select: { id: true, name: true } },
      contact: { select: { id: true, name: true, email: true } },
      interviewLogs: {
        where: { userId },
        orderBy: { occurredAt: "desc" },
      },
    },
  });

  if (!application) {
    notFound();
  }

  const nextSteps = getAllowedTransitions(application.status);

  return (
    <>
      <div className="page-header">
        <div>
          <h1>{application.roleTitle}</h1>
          <p>
            {application.company.name}
            {" · "}
            <span className="badge">{application.status}</span>
          </p>
          <p className="workflow-path" aria-label="Status path">
            {APPLICATION_STATUSES.map((status, index) => (
              <span key={status}>
                {index > 0 ? " → " : null}
                <span
                  className={
                    status === application.status ? "current" : undefined
                  }
                >
                  {status}
                </span>
              </span>
            ))}
          </p>
        </div>
        <div className="actions-row">
          <Link
            className="btn btn-secondary"
            href={`/applications/${application.id}/edit`}
          >
            Edit
          </Link>
          <Link className="btn btn-ghost" href="/applications">
            Back
          </Link>
        </div>
      </div>

      <div className="layout-split">
        <section className="panel">
          <h2 className="section-title">Details</h2>
          <dl className="detail-grid">
            <div className="detail-item">
              <dt>Company</dt>
              <dd>
                <Link href={`/companies/${application.company.id}`}>
                  {application.company.name}
                </Link>
              </dd>
            </div>
            <div className="detail-item">
              <dt>Contact</dt>
              <dd>
                {application.contact ? (
                  <Link href={`/contacts/${application.contact.id}`}>
                    {application.contact.name}
                  </Link>
                ) : (
                  "—"
                )}
              </dd>
            </div>
            <div className="detail-item">
              <dt>Status</dt>
              <dd>
                <span className="badge">{application.status}</span>
                {isTerminalStatus(application.status)
                  ? " (terminal)"
                  : nextSteps.length
                    ? ` · next: ${nextSteps.join(", ")}`
                    : null}
              </dd>
            </div>
            <div className="detail-item">
              <dt>Applied at</dt>
              <dd>
                {application.appliedAt
                  ? application.appliedAt.toLocaleDateString()
                  : "—"}
              </dd>
            </div>
            <div className="detail-item">
              <dt>Source</dt>
              <dd>{application.source ?? "—"}</dd>
            </div>
            <div className="detail-item">
              <dt>Interview logs</dt>
              <dd>{application.interviewLogs.length}</dd>
            </div>
          </dl>
          {application.notes ? (
            <div style={{ marginTop: "1rem" }}>
              <h3 className="section-title">Notes</h3>
              <p style={{ whiteSpace: "pre-wrap", margin: 0 }}>
                {application.notes}
              </p>
            </div>
          ) : null}
        </section>

        <div>
          <StatusTransitionForm
            applicationId={application.id}
            currentStatus={application.status}
            appliedAt={application.appliedAt}
          />
          <div style={{ marginTop: "1rem" }}>
            <ConfirmDeleteForm
              id={application.id}
              action={deleteApplicationAction}
              label="Delete application"
              warning="Delete this application permanently. Interview logs for it will also be removed."
            />
          </div>
        </div>
      </div>

      <section className="panel" style={{ marginTop: "1rem" }}>
        <h2 className="section-title">Interview history</h2>
        <InterviewLogList logs={application.interviewLogs} />
      </section>

      <div style={{ marginTop: "1rem" }}>
        <InterviewLogForm
          applicationId={application.id}
          currentStatus={application.status}
        />
      </div>
    </>
  );
}
