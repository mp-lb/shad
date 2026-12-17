"use client";
import { useEffect, useState, useRef } from "react";
import { Command } from "cmdk";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type Job = {
  id: string;
  title: string;
  description: string;
  analysis: boolean;
  dryRun: boolean;
  destructive: boolean;
  initial: string;
  batched?: boolean;
};
type Pointer = { id: string; runId: string; revision: number };
type Request = {
  runId?: string;
  revision?: number;
  id: string;
  action: "analyze" | "dryRun" | "history" | "prepare" | "run" | "advance";
  json: string;
  token?: string;
  acceptDataLoss?: boolean;
};
type Result = {
  next?: Pointer;
  progress?: number;
  token?: string;
  report?: string;
  status?: string;
  count?: number;
  entries?: {
    _id: string;
    revision?: number;
    resumable?: boolean;
    progress?: number;
    batches?: number;
    startedAt: string;
    actor: string;
    mode: string;
    status: string;
  }[];
};
type Execute = (request: Request) => Promise<Result>;

function Report({ text, name }: { text: string; name: string }) {
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(""), 3000);
    return () => window.clearTimeout(timer);
  }, [message]);

  async function copyReport() {
    try {
      await navigator.clipboard.writeText(text);
      setMessage("Copied");
    } catch {
      setMessage(
        "Clipboard unavailable. Click the report to select all, then copy.",
      );
    }
  }

  return (
    <div className="grid min-w-0 gap-2">
      <pre className="max-h-80 select-all overflow-auto rounded-md bg-muted p-3 text-xs">
        {text}
      </pre>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        <a
          className="underline underline-offset-4"
          download={name + ".json"}
          href={
            "data:application/json;charset=utf-8," + encodeURIComponent(text)
          }
        >
          Download JSON report
        </a>
        <Button
          type="button"
          variant="link"
          className="h-auto p-0 font-normal text-inherit underline"
          onClick={copyReport}
        >
          Copy JSON
        </Button>
        <span role="status" className="text-muted-foreground">
          {message}
        </span>
      </div>
    </div>
  );
}

function JobDetails({ job, execute }: { job: Job; execute: Execute }) {
  const [json, setJson] = useState(job.initial);
  const [history, setHistory] = useState<Result>();
  const [analysis, setAnalysis] = useState<string>();
  const [result, setResult] = useState<Result>();
  const [token, setToken] = useState<string>();
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState<Request["action"]>();
  const [error, setError] = useState("");
  const [revision, refresh] = useState(0);
  const [historyError, setHistoryError] = useState(false);
  const stop = useRef(false);
  const [pausing, setPausing] = useState(false);
  useEffect(
    () => () => {
      stop.current = true;
    },
    [],
  );
  const client = useRef(execute);
  useEffect(() => {
    client.current = execute;
  }, [execute]);
  useEffect(() => {
    let active = true;
    const reload = () =>
      client
        .current({ id: job.id, json: "{}", action: "history" })
        .then((value) => {
          if (active) {
            setHistory(value);
            setHistoryError(false);
          }
        })
        .catch(() => {
          if (active) setHistoryError(true);
        });
    void reload();
    const interval = setInterval(() => void reload(), 10000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [job.id, revision]);
  function reset() {
    setError("");
    setToken(undefined);
    setAccepted(false);
    setResult(undefined);
    setAnalysis(undefined);
  }
  async function act(action: Request["action"], resume?: Pointer) {
    if (busy) return;
    stop.current = false;
    setPausing(false);
    setBusy(action);
    setError("");
    setToken(undefined);
    setAccepted(false);
    setResult(undefined);
    try {
      if (!resume) JSON.parse(json);
      let response = await execute(
        resume
          ? { ...resume, action: "advance", json: "{}" }
          : { id: job.id, action, json, token, acceptDataLoss: accepted },
      );
      while (response.next && !stop.current) {
        setResult(response);
        response = await client.current({
          ...response.next,
          action: "advance",
          json: "{}",
        });
      }
      if (action === "analyze" || action === "prepare") {
        setAnalysis(job.analysis ? response.report : undefined);
        setToken(response.token);
      } else {
        setResult(response);
        if (action === "run" || action === "advance") setAnalysis(undefined);
      }
    } catch (e) {
      setError(
        (action === "run" || action === "advance"
          ? "Check history before retrying. "
          : "") + (e instanceof Error ? e.message : "Request failed"),
      );
    } finally {
      setBusy(undefined);
      refresh((n) => n + 1);
    }
  }
  const panel =
    "grid min-w-0 gap-3 rounded-xl border bg-card p-5 text-card-foreground";
  const activeRun = history?.entries?.find(
    (entry) => entry.status === "running",
  );
  const running = !!activeRun;
  const driving = job.batched && (busy === "run" || busy === "advance");
  const resume =
    activeRun?.resumable && activeRun.revision !== undefined
      ? { id: job.id, runId: activeRun._id, revision: activeRun.revision }
      : undefined;
  const progress = driving
    ? result?.progress
    : (activeRun?.progress ?? result?.progress);
  const last = history?.entries?.find((entry) => entry.mode === "run");
  return (
    <div className="grid min-w-0 gap-4 text-sm">
      <div className="grid gap-1">
        <p>{job.description}</p>
        <p className="text-muted-foreground">
          {history?.count ?? "…"} live runs{" "}
          {last && " · Last run " + new Date(last.startedAt).toLocaleString()}
        </p>
      </div>
      {job.initial !== "{}" && (
        <label className="grid gap-2 font-medium">
          Inputs (JSON)
          <Textarea
            className="min-h-28 font-mono"
            spellCheck={false}
            disabled={!!busy || running}
            value={json}
            onChange={(event) => {
              reset();
              setJson(event.target.value);
            }}
          />
        </label>
      )}
      {job.analysis && (
        <section className={panel}>
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-semibold">Analysis</h3>
            <Button
              type="button"
              variant="outline"
              disabled={!!busy || running}
              onClick={() => void act("analyze")}
            >
              {analysis ? "Refresh analysis" : "Analyze"}
            </Button>
          </div>
          {analysis ? (
            <Report text={analysis} name={job.id + "-analysis"} />
          ) : (
            <p className="text-muted-foreground">
              Check the current state before making changes.
            </p>
          )}
        </section>
      )}
      <section className={panel}>
        <h3 className="font-semibold">Run</h3>
        {job.destructive && (
          <p className="font-medium text-destructive">
            This job permanently deletes data.
          </p>
        )}
        {!analysis && !running && !driving && (
          <p>
            {job.analysis
              ? "No analysis yet. Review will check the current state."
              : "This job has no analysis. Check the scope carefully before running."}
          </p>
        )}
        {token && (
          <p>
            Confirm the live run of <strong>{job.title}</strong> with the inputs
            above.
          </p>
        )}
        {token && job.destructive && (
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
            />
            I accept permanent data loss
          </label>
        )}
        <div className="flex flex-wrap gap-2">
          {driving ? (
            <Button
              type="button"
              variant="outline"
              disabled={pausing}
              onClick={() => {
                stop.current = true;
                setPausing(true);
              }}
            >
              {pausing ? "Pausing after this batch…" : "Pause"}
            </Button>
          ) : resume ? (
            <Button
              type="button"
              disabled={!!busy}
              onClick={() => void act("advance", resume)}
            >
              Resume
            </Button>
          ) : token ? (
            <>
              <Button
                type="button"
                disabled={!!busy || running || (job.destructive && !accepted)}
                variant={job.destructive ? "destructive" : "default"}
                onClick={() => void act("run")}
              >
                Confirm and run
              </Button>
              <Button type="button" variant="outline" onClick={reset}>
                Cancel
              </Button>
            </>
          ) : (
            <>
              {job.dryRun && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={!!busy || running}
                  onClick={() => void act("dryRun")}
                >
                  Dry run
                </Button>
              )}
              <Button
                type="button"
                disabled={!!busy || running}
                onClick={() => void act("prepare")}
              >
                Review and run
              </Button>
            </>
          )}
        </div>
        {job.batched && (
          <p className="text-muted-foreground">
            {progress !== undefined && (
              <>Processed {progress.toLocaleString()} · </>
            )}
            {resume && !busy
              ? "Ready to resume with the original inputs."
              : "Closing this tab stops requests after the current batch."}
          </p>
        )}
        {(busy || (running && !resume)) && (
          <p role="status">
            {busy === "dryRun"
              ? "Simulating changes…"
              : busy === "run" || busy === "advance" || running
                ? "Running…"
                : "Checking…"}
          </p>
        )}
        {error && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}
        {result?.report && (
          <>
            <p role="status">Result · {result.status}</p>
            <Report text={result.report} name={job.id + "-result"} />
          </>
        )}
      </section>
      <section className={panel}>
        <h3 className="font-semibold">Run history</h3>
        {historyError && <p role="alert">History unavailable. Retrying…</p>}
        {history?.entries?.length === 0 && (
          <p className="text-muted-foreground">No runs yet.</p>
        )}
        {!!history?.entries?.length && (
          <div className="overflow-x-auto">
            <table className="w-full whitespace-nowrap text-left text-sm">
              <thead>
                <tr>
                  {["Started", "Mode", "Operator", "Status"].map((label) => (
                    <th
                      key={label}
                      className="pr-4 pb-2 font-medium text-muted-foreground"
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {history.entries.map((entry) => (
                  <tr className="border-t" key={entry._id}>
                    <td className="py-2 pr-4">
                      {new Date(entry.startedAt).toLocaleString()}
                    </td>
                    <td className="pr-4">
                      {entry.mode === "run" ? "Live" : "Dry run"}
                    </td>
                    <td className="pr-4">{entry.actor}</td>
                    <td>
                      {entry.resumable && !driving
                        ? "Ready to resume"
                        : entry.status}
                      {entry.batches !== undefined &&
                        " · " + entry.batches + " batches"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export function DataJobs({ jobs, execute }: { jobs: Job[]; execute: Execute }) {
  const [id, select] = useState("");
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const job = jobs.find((item) => item.id === id);
  if (!jobs.length) return <p>No data jobs registered.</p>;
  return (
    <div className="grid min-w-0 gap-4">
      <div
        className="relative"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget))
            setOpen(false);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setOpen(false);
            button.current?.focus();
          }
        }}
      >
        <Button
          ref={button}
          type="button"
          variant="outline"
          aria-expanded={open}
          aria-haspopup="listbox"
          className="w-full justify-between"
          onClick={() => setOpen(!open)}
        >
          <span className="truncate">{job?.title ?? "Select a data job"}</span>
          <span aria-hidden>⌄</span>
        </Button>
        {open && (
          <Command className="absolute inset-x-0 top-full z-30 mt-1 rounded-lg border bg-popover p-1 text-popover-foreground shadow-lg">
            <Command.Input
              autoFocus
              aria-label="Find a data job"
              placeholder="Search jobs…"
              className="w-full border-b bg-transparent p-3 text-sm outline-none"
            />
            <Command.List className="max-h-72 overflow-y-auto">
              <Command.Empty className="p-3 text-sm">
                No matching jobs.
              </Command.Empty>
              {jobs.map((item) => (
                <Command.Item
                  key={item.id}
                  value={item.id + " " + item.title}
                  onSelect={() => {
                    select(item.id);
                    setOpen(false);
                    button.current?.focus();
                  }}
                  className="cursor-pointer rounded-md p-3 text-sm data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground"
                >
                  {item.title}
                </Command.Item>
              ))}
            </Command.List>
          </Command>
        )}
      </div>
      {job && <JobDetails key={job.id} job={job} execute={execute} />}
    </div>
  );
}
