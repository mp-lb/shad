"use client"

import { useEffect, useState } from "react"
import {
  defaultThemeFont,
  themeFontOptions,
  useSystemTheme,
  type ThemeFont,
  type ThemeMode,
  type ThemeTemperature,
} from "@mp-lb/theme"
import {
  ThemeFontSwitch,
  ThemeModeSwitch,
  ThemeToneSwitch,
} from "../../../registry/theme-controls/theme-controls"

export function ThemeControlsDemo() {
  const [mode, setMode] = useState<ThemeMode>("auto")
  const [tone, setTone] = useState<ThemeTemperature>("cool")
  const [font, setFont] = useState<ThemeFont>(defaultThemeFont)
  const system = useSystemTheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const effective = mode === "auto" ? (mounted ? system : "light") : mode
  const option = themeFontOptions.find((item) => item.id === font)

  return (
    <div className="flex flex-col gap-4 rounded-lg border p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        Theme <ThemeModeSwitch value={mode} onChange={setMode} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        Tone <ThemeToneSwitch value={tone} onChange={setTone} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        Font <ThemeFontSwitch value={font} onChange={setFont} />
      </div>
      <div
        className={`theme-sample ${effective} theme-${tone} ${option?.className} rounded-md border p-5`}
      >
        <div
          className="text-xl font-semibold"
          style={{ fontFamily: "var(--app-font-display)" }}
        >
          Meeting notes
        </div>
        <div style={{ fontFamily: "var(--app-font-body)" }}>
          The next review is on Friday at 10 am.
        </div>
      </div>
    </div>
  )
}
