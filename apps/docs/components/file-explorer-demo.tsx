"use client"
import { useState } from "react"
import { FileExplorer } from "../../../registry/file-explorer/file-explorer"

const file = {
  id: "1048", name: "Survey.pdf", contentType: "application/pdf", sizeBytes: 2000,
  state: "ready", references: 2, permanent: false, due: null, attempts: 0,
}

export function FileExplorerDemo() {
  const [cursor, setCursor] = useState("")
  const files = cursor
    ? [{ ...file, id: "1050", name: "Contract.pdf", references: 0, permanent: true }]
    : [file, { ...file, id: "1049", name: "Draft.pdf", state: "pending", references: 0, due: Date.UTC(2027, 1, 4) }]
  return <FileExplorer key={cursor} page={{ files, chargedBytes: 6000, next: cursor ? null : "1049" }}
    onNext={setCursor} onBack={cursor ? () => setCursor("") : undefined} />
}
