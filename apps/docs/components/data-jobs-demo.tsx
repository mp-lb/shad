"use client";
import { DataJobs } from "../../../registry/data-jobs/data-jobs";
import { useRef } from "react";

export function DataJobsDemo() {
  const entries = useRef<
    {
      _id: string;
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
      execute={async ({ action, id }) => {
        const rows = entries.current.filter((row) => row._id.startsWith(id));
        if (action === "history")
          return {
            entries: rows,
            count: rows.filter((row) => row.mode === "run").length,
          };
        if (action === "prepare")
          return { token: "demo", report: '{"pending": 3}' };
        if (action === "analyze") return { report: '{"pending": 3}' };
        entries.current.unshift({
          _id: id + crypto.randomUUID(),
          startedAt: new Date().toISOString(),
          actor: "Demo",
          mode: action,
          status: "succeeded",
        });
        return {
          status: "succeeded",
          report: action === "dryRun" ? '{"wouldChange": 3}' : '{"changed": 3}',
        };
      }}
    />
  );
}
