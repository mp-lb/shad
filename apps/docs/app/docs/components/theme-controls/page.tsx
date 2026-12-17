import { DocsPage } from "fumadocs-ui/layouts/docs/page"
import { PageHeader } from "@/components/page-header"
import { ThemeControlsDemo } from "@/components/theme-controls-demo"
import "./preview.css"

export default function ThemeControlsPage() {
  return (
    <DocsPage footer={{ enabled: false }} tableOfContent={{ enabled: false }}>
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Theme controls"
          description="Choose light or dark mode, a tone and a font. Auto follows the system. Noir increases contrast."
          install="pnpm dlx shadcn@latest add https://shad.mplb.dev/r/theme-controls.json"
        />
        <ThemeControlsDemo />
        <p>
          Replace the generated palette, Tailwind mappings and base rules with{" "}
          <code>@import "@mp-lb/theme/tailwind.css";</code> after the shadcn
          imports. Use standard radius utilities for square controls and reserve{" "}
          <code>rounded-full</code> for circles such as avatars and status dots.
        </p>
        <p>
          Mount <code>ThemeProvider</code> from <code>@mp-lb/theme</code> with a
          stable
          <code> storageKey</code> at the root. Each control accepts a value and
          an onChange callback. If your app already stores preferences, use{" "}
          <code>useAppliedTheme</code> at the root instead.
        </p>
        <pre className="overflow-x-auto rounded-md bg-muted p-4 text-sm">
          <code>{`const appearance = useTheme()

<ThemeModeSwitch value={appearance.theme} onChange={appearance.setTheme} />
<ThemeToneSwitch value={appearance.themeTemperature} onChange={appearance.setThemeTemperature} />
<ThemeFontSwitch value={appearance.themeFont} onChange={appearance.setThemeFont} />`}</code>
        </pre>
      </div>
    </DocsPage>
  )
}
