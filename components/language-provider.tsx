"use client"

import * as React from "react"
import { getDictionary, LANGUAGE_STORAGE_KEY, type Language, type UiDictionary } from "@/lib/i18n"

interface LanguageContextValue {
  language: Language
  setLanguage: (lang: Language) => void
  toggleLanguage: () => void
  t: UiDictionary
}

const LanguageContext = React.createContext<LanguageContextValue>({
  language: "en",
  setLanguage: () => {},
  toggleLanguage: () => {},
  t: getDictionary("en"),
})

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = React.useState<Language>("en")

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY)
      if (saved === "ta" || saved === "en") {
        setLanguageState(saved)
        document.documentElement.lang = saved
      }
    } catch {
      // Ignore storage access errors in restricted browsers
    }
  }, [])

  const setLanguage = React.useCallback((next: Language) => {
    setLanguageState(next)
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next)
    } catch {
      // Ignore storage errors
    }
    if (typeof document !== "undefined") {
      document.documentElement.lang = next
    }
  }, [])

  const toggleLanguage = React.useCallback(() => {
    setLanguage(language === "en" ? "ta" : "en")
  }, [language, setLanguage])

  const value = React.useMemo(
    () => ({
      language,
      setLanguage,
      toggleLanguage,
      t: getDictionary(language),
    }),
    [language, setLanguage, toggleLanguage],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage(): LanguageContextValue {
  return React.useContext(LanguageContext)
}
