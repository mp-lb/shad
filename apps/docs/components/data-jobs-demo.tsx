"use client";
import { DataJobs } from "../../../registry/data-jobs/data-jobs";
import { useRef } from "react";

export function DataJobsDemo() {
  const entries = useRef<
    {
      _id: string;
      revision?: number;
      resumable?: boolean;
      progress?: number;
      startedAt: string;
      actor: string;
      mode: string;
      status: string;
    }[]
  >([]);
  return (
    <DataJobs
      jobs={[
        {
          id: "sizes",
          batched: true,
          title: "Repair file sizes",
          description: "Recalculate byte counts for a batch of files.",
          analysis: true,
          dryRun: true,
          destructive: false,
          initial: '{ "limit": 50 }',
        },
        {
          id: "cleanup",
          title: "Delete retired fixtures",
          description: "Remove unused test fixtures.",
          analysis: false,
          dryRun: false,
          destructive: true,
          initial: "{}",
        },
      ]}
      execute={async ({ action, id, runId }) => {
        const rows = entries.current.filter((row) => row._id.startsWith(id));
        if (action === "history")
          return {
            entries: rows,
            count: rows.filter((row) => row.mode === "run").length,
          };
        if (action === "prepare")
          return { token: "demo", report: '{"pending": 3}' };
        if (action === "analyze") return { report: '{"pending": 3}' };
        if (id === "sizes" && (action === "advance" || action === "run")) {
          const row = rows.find((row) => row._id === runId) ?? {
            _id: id + crypto.randomUUID(),
            startedAt: new Date().toISOString(),
            actor: "Demo",
            mode: "run",
            status: "running",
            progress: 0,
            revision: 0,
            resumable: false,
          };
          if (!runId) entries.current.unshift(row);
          row.resumable = false;
          await new Promise((resolve) => setTimeout(resolve, 1000));
          row.progress = (row.progress ?? 0) + 1;
          row.revision = row.progress;
          row.resumable = row.progress < 3;
          if (row.resumable)
            return {
              next: { id, runId: row._id, revision: row.revision },
              progress: row.progress,
            };
          row.status = "succeeded";
          return {
            status: row.status,
            progress: 3,
            report: '{\n  "changed": 3\n}',
          };
        }
        entries.current.unshift({
          _id: id + crypto.randomUUID(),
          startedAt: new Date().toISOString(),
          actor: "Demo",
          mode: action,
          status: "succeeded",
        });
        return {
          status: "succeeded",
          report:
            action === "dryRun"
              ? '{\n  "wouldChange": 3\n}'
              : '{\n  "changed": 3\n}',
        };
      }}
    />
  );
}
