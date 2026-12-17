# MAP Lab theme

For React 19 with a TypeScript-aware bundler. Import `@mp-lb/theme/styles.css` after shadcn’s stylesheet and remove the generated palette. Keep the app's Tailwind mappings. Map body and heading fonts to `--app-font-body` and `--app-font-display`.

Wrap the app in `<ThemeProvider storageKey="my-app-theme">` and read `useTheme()` in your own controls. The provider stores the mode under that key and appends `-temperature` and `-font` for the other settings. Defaults are auto, cool and IBM Plex Sans. Mount one provider per document with a stable key.

Apps with an existing store can call `useAppliedTheme({ theme, themeTemperature, themeFont }, afterApply)` once at the root. The optional callback runs after updating the document, for example to sync desktop window colours. Use `themeFontOptions` for font labels and IDs. The stylesheet uses warm as its unmodified base. Cool and Noir work in both light and dark mode.
