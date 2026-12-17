"use client"
import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export type FileExplorerPage = {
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
  }[]
}

type Props = {
  page: FileExplorerPage
  onNext: (cursor: string) => void
  onBack?: () => void
  busy?: boolean
}

const bytes = (value: number) => value.toLocaleString("en-US") + " bytes"

export function FileExplorer({ page, onNext, onBack, busy }: Props) {
  const [filter, setFilter] = React.useState("")
  const query = filter.trim().toLowerCase()
  const rows = page.files.filter(file =>
    [file.name, file.id, file.contentType, file.state].some(value => value.toLowerCase().includes(query))
  )

  return (
    <section aria-label="File explorer" aria-busy={busy} className="space-y-4 rounded-lg border p-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-medium">{bytes(page.chargedBytes)} charged</div>
          <div className="text-muted-foreground">Includes pending uploads</div>
        </div>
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
            </div>
            <div className="space-y-1">
              <span className="rounded-md bg-muted px-2 py-1 text-xs capitalize">{file.state}</span>
              <div>{file.references} {file.references === 1 ? "reference" : "references"}{file.permanent && " · Kept"}</div>
              {file.due !== null && <div className="text-muted-foreground">Review after {new Date(file.due).toISOString().slice(0, 10)}</div>}
              {file.attempts > 0 && <div>Deletion attempts · {file.attempts}</div>}
            </div>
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
