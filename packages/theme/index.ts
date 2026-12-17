import {
  createContext,
  createElement,
  type ReactNode,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react"

export const defaultThemeFont = "ibm-plex-sans"

export const themeFontOptions = [
  {
    className: "theme-font-inter",
    id: "inter",
    label: "Inter",
  },
  {
    className: "theme-font-ibm-plex-sans",
    id: "ibm-plex-sans",
    label: "IBM Plex Sans",
  },
  {
    className: "theme-font-figtree",
    id: "figtree",
    label: "Figtree",
  },
  {
    className: "theme-font-hanken-grotesk",
    id: "hanken-grotesk",
    label: "Hanken Grotesk",
  },
  {
    className: "theme-font-spectral",
    id: "spectral",
    label: "Spectral",
  },
] as const

export type ThemeFont = (typeof themeFontOptions)[number]["id"]

export const isThemeFont = (value: string | null): value is ThemeFont =>
  themeFontOptions.some((option) => option.id === value)

export type ThemeMode = "auto" | "light" | "dark"
type EffectiveTheme = "light" | "dark"
export type ThemeTemperature = "cool" | "warm" | "noir"

type ThemeContextValue = {
  isDark: boolean
  effectiveTheme: EffectiveTheme
  setIsDark: (isDark: boolean) => void
  setTheme: (theme: ThemeMode) => void
  theme: ThemeMode
  themeFont: ThemeFont
  setThemeFont: (themeFont: ThemeFont) => void
  themeTemperature: ThemeTemperature
  setThemeTemperature: (themeTemperature: ThemeTemperature) => void
}

type Preferences = {
  theme: ThemeMode
  themeTemperature: ThemeTemperature
  themeFont: ThemeFont
}

function readPreference(key: string) {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function savePreference(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // Appearance still works when storage is unavailable.
  }
}

export function initialPreferences(storageKey: string): Preferences {
  const theme = readPreference(storageKey)
  const temperature = readPreference(storageKey + "-temperature")
  const font = readPreference(storageKey + "-font")
  return {
    theme: theme === "dark" || theme === "light" ? theme : "auto",
    themeTemperature:
      temperature === "mono" || temperature === "noir"
        ? "noir"
        : temperature === "warm"
          ? "warm"
          : "cool",
    themeFont: isThemeFont(font) ? font : defaultThemeFont,
  }
}

const getSystemTheme = (): EffectiveTheme => {
  if (typeof window === "undefined" || !window.matchMedia) {
    return "light"
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light"
}

export function useSystemTheme() {
  const [systemTheme, setSystemTheme] = useState(getSystemTheme)
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) {
      return
    }

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)")
    const updateSystemTheme = () => setSystemTheme(getSystemTheme())

    updateSystemTheme()
    mediaQuery.addEventListener("change", updateSystemTheme)

    return () => mediaQuery.removeEventListener("change", updateSystemTheme)
  }, [])

  return systemTheme
}

export function applyTheme(
  mode: EffectiveTheme,
  temperature: ThemeTemperature,
  font: ThemeFont,
) {
  const root = document.documentElement
  root.classList.toggle("dark", mode === "dark")
  // Let the stylesheet take over from any pre-render bootstrap script.
  if (root.style.colorScheme) root.style.removeProperty("color-scheme")
  root.classList.toggle("theme-cool", temperature === "cool")
  root.classList.toggle("theme-noir", temperature === "noir")
  for (const option of themeFontOptions) {
    root.classList.toggle(option.className, font === option.id)
  }
}

// Apps with their own preference store can use this hook directly.
export function useAppliedTheme(
  { theme, themeTemperature, themeFont }: Preferences,
  afterApply?: () => void,
) {
  const systemTheme = useSystemTheme()
  const effectiveTheme = theme === "auto" ? systemTheme : theme
  useLayoutEffect(() => {
    applyTheme(effectiveTheme, themeTemperature, themeFont)
    afterApply?.()
  }, [effectiveTheme, themeTemperature, themeFont, afterApply])
  return effectiveTheme
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

export function ThemeProvider({
  children,
  storageKey = "theme",
}: {
  children: ReactNode
  storageKey?: string
}) {
  const [initial] = useState(() => initialPreferences(storageKey))
  const [theme, setTheme] = useState(initial.theme)
  const [themeTemperature, setThemeTemperature] = useState(
    initial.themeTemperature,
  )
  const [themeFont, setThemeFont] = useState(initial.themeFont)
  const effectiveTheme = useAppliedTheme({ theme, themeTemperature, themeFont })

  useEffect(() => {
    savePreference(storageKey, theme)
    savePreference(storageKey + "-temperature", themeTemperature)
    savePreference(storageKey + "-font", themeFont)
  }, [storageKey, theme, themeTemperature, themeFont])

  const value = useMemo<ThemeContextValue>(
    () => ({
      isDark: effectiveTheme === "dark",
      effectiveTheme,
      setIsDark: (isDark) => setTheme(isDark ? "dark" : "light"),
      setTheme,
      theme,
      themeFont,
      setThemeFont,
      themeTemperature,
      setThemeTemperature,
    }),
    [effectiveTheme, theme, themeFont, themeTemperature],
  )

  return createElement(ThemeContext.Provider, { value }, children)
}

export const useTheme = () => {
  const value = useContext(ThemeContext)

  if (!value) {
    throw new Error("useTheme must be used inside ThemeProvider")
  }

  return value
}
