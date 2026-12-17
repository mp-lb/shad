# MAP Lab theme

For React 19 and Tailwind 4, replace the generated palette, theme mappings and base rules with one import after the framework styles.

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@import "@mp-lb/theme/tailwind.css";
```

The package owns the dark variant, colour and font mappings, card shadow, borders and radius scale. All three tones use square corners. Use standard radius utilities such as `rounded-md` for controls and `var(--radius)` in custom CSS. Reserve `rounded-full` for genuine circles such as avatars and status dots. Keep product colours and layout in the app. The plain `@mp-lb/theme/styles.css` export supplies variables and font assets without Tailwind.

Wrap the app in `<ThemeProvider storageKey="my-app-theme">` and read `useTheme()` in your own controls. The provider stores the mode under that key and appends `-temperature` and `-font` for the other settings. Defaults are auto, cool and IBM Plex Sans. Mount one provider per document with a stable key.

Apps with an existing store can call `useAppliedTheme({ theme, themeTemperature, themeFont }, afterApply)` once at the root. The optional callback runs after updating the document, for example to sync desktop window colours. Use `themeFontOptions` for font labels and IDs. The stylesheet uses warm as its unmodified base. Cool and Noir work in both light and dark mode.
