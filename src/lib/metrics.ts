import type { ApplicationStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { APPLICATION_STATUSES } from "@/lib/status-workflow";

export type StatusCountRow = {
  status: ApplicationStatus;
  count: number;
};

export type DashboardMetrics = {
  applicationCount: number;
  companyCount: number;
  contactCount: number;
  interviewLogCount: number;
  countsByStatus: StatusCountRow[];
  /** Mean calendar days from applied_at to first interview_log.occurred_at. */
  averageDaysToFirstInterview: number | null;
  appsWithFirstInterview: number;
};

function daysBetween(from: Date, to: Date): number {
  const ms = to.getTime() - from.getTime();
  return ms / (1000 * 60 * 60 * 24);
}

/**
 * Ownership-scoped dashboard metrics using Prisma Client only
 * (no string-concatenated SQL).
 */
export async function getDashboardMetrics(
  userId: string,
): Promise<DashboardMetrics> {
  const [
    applicationCount,
    companyCount,
    contactCount,
    interviewLogCount,
    byStatus,
    appsWithInterviews,
  ] = await Promise.all([
    prisma.application.count({ where: { userId } }),
    prisma.company.count({ where: { userId } }),
    prisma.contact.count({ where: { userId } }),
    prisma.interviewLog.count({ where: { userId } }),
    prisma.application.groupBy({
      by: ["status"],
      where: { userId },
      _count: { _all: true },
    }),
    prisma.application.findMany({
      where: {
        userId,
        appliedAt: { not: null },
        interviewLogs: { some: {} },
      },
      select: {
        appliedAt: true,
        interviewLogs: {
          orderBy: { occurredAt: "asc" },
          take: 1,
          select: { occurredAt: true },
        },
      },
    }),
  ]);

  const countMap = new Map(
    byStatus.map((row) => [row.status, row._count._all] as const),
  );

  const countsByStatus: StatusCountRow[] = APPLICATION_STATUSES.map(
    (status) => ({
      status,
      count: countMap.get(status) ?? 0,
    }),
  );

  const deltas: number[] = [];
  for (const app of appsWithInterviews) {
    const appliedAt = app.appliedAt;
    const first = app.interviewLogs[0]?.occurredAt;
    if (!appliedAt || !first) continue;
    deltas.push(daysBetween(appliedAt, first));
  }

  const averageDaysToFirstInterview =
    deltas.length > 0
      ? deltas.reduce((sum, value) => sum + value, 0) / deltas.length
      : null;

  return {
    applicationCount,
    companyCount,
    contactCount,
    interviewLogCount,
    countsByStatus,
    averageDaysToFirstInterview,
    appsWithFirstInterview: deltas.length,
  };
}
