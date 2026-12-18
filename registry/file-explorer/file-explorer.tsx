"use client"
import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export type FileExplorerPage = {
  stats?: { ready: number; pending: number; deleting: number; linked: number; references: number; kept: number; unretained: number }
  chargedBytes: number
  next: string | null
  files: {
    id: string
    name: string
    contentType: string
    sizeBytes: number
    state: string
    references: number
    permanent: boolean
    due: number | null
    attempts: number
    owners?: { type: string; id: string; field: string }[]
    exclusive?: boolean
    eligible?: boolean
    available?: boolean
  }[]
}

export type ExplorerFile = FileExplorerPage["files"][number]

type Props = {
  toolbar?: React.ReactNode
  renderActions?: (file: ExplorerFile) => React.ReactNode
  ownerLabel?: (owner: { type: string; id: string; field: string }) => string
  quotaBytes?: number
  onKeepChange?: (file: ExplorerFile, keep: boolean) => void
  onDownload?: (file: ExplorerFile) => void
  onDeleteExpired?: (file: ExplorerFile) => void
  page: FileExplorerPage
  onNext: (cursor: string) => void
  onBack?: () => void
  busy?: boolean
}

const bytes = (value: number) => value.toLocaleString("en-US") + " bytes"

export function FileExplorer({
  page, onNext, onBack, busy, toolbar, quotaBytes, renderActions, ownerLabel,
  onKeepChange, onDownload, onDeleteExpired,
}: Props) {
  const [confirm, setConfirm] = React.useState<string>()
  const { stats } = page
  const [filter, setFilter] = React.useState("")
  const query = filter.trim().toLowerCase()
  const rows = page.files.filter(file =>
    [file.name, file.id, file.contentType, file.state].some(value => value.toLowerCase().includes(query))
  )

  return (
    <section aria-label="File explorer" aria-busy={busy} className="space-y-4 rounded-lg border p-4 text-sm">
      {stats && (
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            ["Ready files", stats.ready, stats.pending + " pending · " + stats.deleting + " deleting"],
            ["Linked files", stats.linked, stats.references + " total links"],
            ["Kept manually", stats.kept, "Independent of links"],
            ["Unretained", stats.unretained, "Ready without links or holds"],
          ].map(([label, count, hint]) => (
            <div key={label} className="rounded-md bg-muted/50 p-3">
              <dt className="font-medium">{label}</dt>
              <dd className="text-2xl font-semibold tabular-nums">{count}</dd>
              <dd className="text-xs text-muted-foreground">{hint}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-medium">{bytes(page.chargedBytes)}{quotaBytes !== undefined && " of " + bytes(quotaBytes)} charged</div>
          <div className="text-muted-foreground">Includes pending uploads</div>
        </div>
        {toolbar}
        <Input type="search" aria-label="Filter this page" placeholder="Filter this page" className="max-w-xs"
          value={filter} onChange={event => setFilter(event.target.value)} />
      </div>
      <ul className="divide-y border-y">
        {rows.map(file => (
          <li key={file.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="min-w-0 space-y-1">
              <div className="break-all font-medium">{file.name}</div>
              <div className="text-muted-foreground">{file.contentType} · {bytes(file.sizeBytes)}</div>
              <code className="select-all break-all text-xs">{file.id}</code>
              {file.owners?.map(owner => (
                <div key={JSON.stringify(owner)} className="break-all text-sm">
                  {ownerLabel?.(owner) ?? [owner.type, owner.id, owner.field].join(" · ")}
                  {file.exclusive && " · Exclusive"}
                </div>
              ))}
            </div>
            <div className="space-y-1">
              <span className="rounded-md bg-muted px-2 py-1 text-xs capitalize">{file.state}</span>{file.eligible && " · Eligible for cleanup"}
              <div>{file.references} {file.references === 1 ? "reference" : "references"}{file.permanent && " · Kept"}</div>
              {file.due !== null && <div className="text-muted-foreground">Review after {new Date(file.due).toISOString().slice(0, 10)}</div>}
              {file.attempts > 0 && <div>Deletion attempts · {file.attempts}</div>}
            </div>
            {(renderActions || onDownload || onKeepChange || onDeleteExpired) && (
              <div className="flex w-full flex-wrap items-center gap-2">
                {file.available && onDownload && (
                  <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => onDownload(file)}>Download</Button>
                )}
                {file.available && onKeepChange && (
                  <Button type="button" size="sm" variant="outline" disabled={busy}
                    onClick={() => onKeepChange(file, !file.permanent)}>{file.permanent ? "Release hold" : "Keep file"}</Button>
                )}
                {file.eligible && onDeleteExpired && (confirm === file.id ? (
                  <>
                    <span>Delete {file.name} permanently?</span>
                    <Button type="button" size="sm" variant="destructive" disabled={busy}
                      onClick={() => { setConfirm(undefined); onDeleteExpired(file) }}>Confirm deletion</Button>
                    <Button type="button" size="sm" variant="outline" onClick={() => setConfirm(undefined)}>Cancel</Button>
                  </>
                ) : (
                  <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => setConfirm(file.id)}>Delete expired file</Button>
                ))}
                {renderActions?.(file)}
              </div>
            )}
          </li>
        ))}
        {!rows.length && <li className="py-6 text-center text-muted-foreground">{query ? "No matches on this page" : "No files"}</li>}
      </ul>
      <div className="flex items-center justify-between">
        <Button type="button" variant="outline" disabled={busy || !onBack} onClick={onBack}>Previous</Button>
        <span aria-live="polite">{busy ? "Loading…" : rows.length + " of " + page.files.length}</span>
        <Button type="button" variant="outline" disabled={busy || !page.next} onClick={() => page.next && onNext(page.next)}>Next</Button>
      </div>
    </section>
  )
}
