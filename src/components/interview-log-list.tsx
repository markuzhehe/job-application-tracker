type InterviewLogListItem = {
  id: string;
  occurredAt: Date | string;
  stage: string;
  outcome: string | null;
  notes: string | null;
};

export function InterviewLogList({ logs }: { logs: InterviewLogListItem[] }) {
  if (logs.length === 0) {
    return <p className="empty">No interview logs yet.</p>;
  }

  return (
    <div className="table-wrap">
      <table className="data">
        <thead>
          <tr>
            <th>When</th>
            <th>Stage</th>
            <th>Outcome</th>
            <th>Notes</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => {
            const when =
              typeof log.occurredAt === "string"
                ? new Date(log.occurredAt)
                : log.occurredAt;
            return (
              <tr key={log.id}>
                <td>{when.toLocaleString()}</td>
                <td>{log.stage}</td>
                <td className="muted">{log.outcome ?? "—"}</td>
                <td className="muted" style={{ whiteSpace: "pre-wrap" }}>
                  {log.notes ?? "—"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
