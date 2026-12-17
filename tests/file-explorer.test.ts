import assert from "node:assert/strict"
import test from "node:test"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { FileExplorer } from "../registry/file-explorer/file-explorer.tsx"

test("explorer renders retention and charged usage without storage actions", () => {
  const file = { id: "1", name: "quote.pdf", contentType: "application/pdf", sizeBytes: 12,
    references: 2, permanent: true, due: null, state: "ready", attempts: 0 }
  const html = renderToStaticMarkup(createElement(FileExplorer, {
    page: { files: [file], chargedBytes: 38, next: null }, onNext: () => {},
  }))
  assert.match(html, /quote.pdf/)
  assert.match(html, /38 bytes charged/)
  assert.match(html, /2 references/)
  assert.doesNotMatch(html, /Delete|Download/)
})
