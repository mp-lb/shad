"use client"
import * as React from "react"
import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type Attachment = { id: string; name: string; sizeBytes: number }
type Props = {
  label: string
  value: Attachment[]
  onChange: (files: Attachment[]) => void
  upload: (file: File, signal: AbortSignal) => Promise<Attachment>
  download?: (id: string) => Promise<string>
  onBusyChange?: (busy: boolean) => void
  accept?: string
  disabled?: boolean
}

/** Controlled attachments. Save the returned IDs on form submission. */
export function FileInput({ label, value, onChange, upload, download, onBusyChange, accept, disabled }: Props) {
  const id = React.useId()
  const request = useRef<AbortController | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  useEffect(() => () => request.current?.abort(), [])

  async function add(file: File) {
    const controller = new AbortController()
    request.current = controller
    setError("")
    setBusy(true)
    onBusyChange?.(true)
    try {
      const item = await upload(file, controller.signal)
      if (!controller.signal.aborted) onChange([...value, item])
    } catch {
      if (!controller.signal.aborted) setError("Upload failed. Check the file and try again.")
    } finally {
      request.current = null
      setBusy(false)
      onBusyChange?.(false)
    }
  }

  async function open(fileId: string) {
    if (!download) return
    setError("")
    try {
      const url = new URL(await download(fileId))
      if (url.protocol !== "https:" && url.origin !== location.origin && url.protocol !== "blob:") throw Error()
      window.location.assign(url.href)
    } catch {
      setError("Couldn’t download the file. Try again.")
    }
  }

  return (
    <div className="grid gap-3">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <Input id={id} type="file" accept={accept} disabled={disabled || busy}
        onChange={(event) => {
          const file = event.currentTarget.files?.[0]
          event.currentTarget.value = ""
          if (file) void add(file)
        }} />
      {busy && <div className="flex items-center justify-between gap-2">
        <span role="status" className="text-muted-foreground text-sm">Uploading…</span>
        <Button type="button" variant="outline" size="sm" onClick={() => request.current?.abort()}>Cancel</Button>
      </div>}
      {error && <p role="alert" className="text-destructive text-sm">{error}</p>}
      {value.length > 0 && <ul className="divide-y rounded-md border">
        {value.map((file) => <li key={file.id} className="flex items-center gap-2 p-2">
          <div className="min-w-0 flex-1 text-sm">
            <p className="truncate" title={file.name}>{file.name}</p>
            <p className="text-muted-foreground text-xs">{file.sizeBytes.toLocaleString()} bytes</p>
          </div>
          {download && <Button type="button" size="sm" variant="outline" disabled={disabled} onClick={() => void open(file.id)}>Download</Button>}
          <Button type="button" size="sm" variant="ghost" disabled={disabled || busy} aria-label={"Remove " + file.name}
            onClick={() => onChange(value.filter((item) => item.id !== file.id))}>Remove</Button>
        </li>)}
      </ul>}
    </div>
  )
}
