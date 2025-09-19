export type Theme = "light" | "dark"

class ThemeStorage {
  private readonly THEME_KEY = "obra-stock-theme"

  getTheme(): Theme {
    if (typeof window === "undefined") return "light"
    const theme = localStorage.getItem(this.THEME_KEY)
    return (theme as Theme) || "light"
  }

  setTheme(theme: Theme) {
    if (typeof window === "undefined") return
    localStorage.setItem(this.THEME_KEY, theme)

    // Apply theme to document
    if (theme === "dark") {
      document.documentElement.classList.add("dark")
    } else {
      document.documentElement.classList.remove("dark")
    }
  }

  toggleTheme(): Theme {
    const currentTheme = this.getTheme()
    const newTheme: Theme = currentTheme === "light" ? "dark" : "light"
    this.setTheme(newTheme)
    return newTheme
  }

  initializeTheme() {
    if (typeof window === "undefined") return
    const theme = this.getTheme()
    this.setTheme(theme)
  }
}

export const themeStorage = new ThemeStorage()
