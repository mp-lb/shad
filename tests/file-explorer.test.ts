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

test("dashboard shows owner links and restricts deletion to eligible files", () => {
  const file = { id: "2", name: "cover.png", contentType: "image/png", sizeBytes: 12,
    references: 1, permanent: false, due: null, state: "ready", attempts: 0, available: true,
    owners: [{ type: "post", id: "7", field: "cover" }], exclusive: true }
  const html = renderToStaticMarkup(createElement(FileExplorer, {
    page: { files: [file], chargedBytes: 38, next: null,
      stats: { ready: 3, pending: 0, deleting: 0, references: 1, linked: 1, kept: 1, unretained: 1 } },
    onNext: () => {}, onDeleteExpired: () => {}, onKeepChange: () => {},
  }))
  assert.match(html, /post · 7 · cover · Exclusive/)
  assert.match(html, /Ready files/)
  assert.match(html, /Keep file/)
  assert.doesNotMatch(html, /Delete expired/)
})
