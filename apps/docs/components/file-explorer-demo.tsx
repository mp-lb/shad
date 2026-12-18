"use client"
import { useState } from "react"
import { FileExplorer, type ExplorerFile } from "../../../registry/file-explorer/file-explorer"

const sample: ExplorerFile = {
  id: "1048", name: "Survey.pdf", contentType: "application/pdf", sizeBytes: 2000,
  state: "ready", references: 0, permanent: false, due: null, attempts: 0, available: true,
}

export function FileExplorerDemo() {
  const [cursor, setCursor] = useState("")
  const [rows, setRows] = useState<ExplorerFile[]>([
    { ...sample, references: 2, owners: ["A", "B"].map(id => ({ type: "Project", id, field: "reports" })) },
    { ...sample, id: "1049", name: "Draft.pdf", state: "pending", available: false, due: Date.UTC(2027, 1, 4) },
    { ...sample, id: "1050", name: "Contract.pdf", permanent: true },
  ])
  const files = cursor ? rows.slice(2) : rows.slice(0, 2)
  const stats = {
    ready: 2, pending: 1, deleting: 0, references: 2, linked: 1,
    kept: rows.filter(row => row.permanent).length,
    unretained: rows.filter(row => row.available && !row.permanent && !row.references).length,
  }
  return <FileExplorer key={cursor} page={{ files, stats, chargedBytes: 6000, next: cursor ? null : "1049" }}
    quotaBytes={10000} onNext={setCursor} onBack={cursor ? () => setCursor("") : undefined}
    onKeepChange={(file, permanent) => setRows(rows.map(row => row.id === file.id ? { ...row, permanent } : row))} />
}
