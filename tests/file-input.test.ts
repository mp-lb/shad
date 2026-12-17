import assert from "node:assert/strict"
import test from "node:test"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { FileInput } from "../registry/file-input/file-input.tsx"

test("file input renders existing attachments with accessible removal and optional downloads", () => {
  const file = { id: "1", name: "quote.pdf", sizeBytes: 12 }
  const html = renderToStaticMarkup(createElement(FileInput, {
    label: "Documents", value: [file], upload: async () => file, onChange: () => {},
  }))
  assert.match(html, /Remove quote.pdf/)
  assert.match(html, /12 bytes/)
  assert.doesNotMatch(html, /Download/)
})
