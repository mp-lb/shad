import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import {
  applyTheme,
  themeFontOptions,
  initialPreferences,
} from "../packages/theme/index.ts"

test("preferences fall back safely without browser storage", () => {
  assert.deepEqual(initialPreferences("test"), {
    theme: "auto",
    themeTemperature: "cool",
    themeFont: "ibm-plex-sans",
  })
})

test("switching tones and fonts clears previous classes and preserves unrelated classes", (t) => {
  const classes = new Set(["desktop"])
  const style = {
    colorScheme: "light",
    removeProperty(name: string) {
      assert.equal(name, "color-scheme")
      this.colorScheme = ""
    },
  }
  const classList = {
    toggle(name: string, enabled: boolean) {
      if (enabled) classes.add(name)
      else classes.delete(name)
    },
  }
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: { documentElement: { classList, style } },
  })
  t.after(() => {
    Reflect.deleteProperty(globalThis, "document")
  })
  const css = readFileSync(
    new URL("../packages/theme/styles.css", import.meta.url),
    "utf8",
  )
  assert.match(css, /:root\s*\{\s*color-scheme: light;/)
  assert.match(css, /\.dark\s*\{\s*color-scheme: dark;/)
  for (const mode of ["dark", "light"] as const) {
    for (const tone of ["cool", "noir", "warm"] as const) {
      for (const font of themeFontOptions) {
        applyTheme(mode, tone, font.id)
        assert.equal(style.colorScheme, "")
        assert.deepEqual(
          classes,
          new Set([
            "desktop",
            font.className,
            ...(mode === "dark" ? ["dark"] : []),
            ...(tone === "warm" ? [] : ["theme-" + tone]),
          ]),
        )
        assert.ok(css.includes("." + font.className + " {"))
      }
    }
  }
})

test("the complete Tailwind radius scale follows the square theme", async () => {
  const { compile } = await import("tailwindcss")
  const read = (name: string) =>
    readFileSync(
      new URL(`../packages/theme/${name}.css`, import.meta.url),
      "utf8",
    )
  const css = read("tailwind").replace(
    '@import "./styles.css";',
    read("styles").replace(/^@import .*$/gm, ""),
  )
  const sizes = ["xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl"]
  const compiler = await compile(css + "\n@tailwind utilities;")
  const output = compiler.build([
    "rounded",
    "rounded-full",
    ...sizes.map((size) => "rounded-" + size),
  ])
  assert.match(output, /--app-radius: 0px;/)
  assert.match(output, /--radius: var\(--app-radius\);/)
  assert.ok(output.includes("border-radius: var(--radius);"))
  for (const size of sizes) {
    assert.ok(output.includes(`--radius-${size}: var(--radius);`))
    assert.ok(output.includes(`border-radius: var(--radius-${size});`))
  }
  assert.ok(output.includes(".rounded-full"))
})
