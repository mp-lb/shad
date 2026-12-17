"use client"
import { useState } from "react"
import { FileInput } from "../../../registry/file-input/file-input"

export function FileInputDemo() {
  const [files, setFiles] = useState<{ id: string; name: string; sizeBytes: number }[]>([])
  return <FileInput label="Attachments" value={files} onChange={setFiles}
    upload={async (file) => ({ id: crypto.randomUUID(), name: file.name, sizeBytes: file.size })} />
}
