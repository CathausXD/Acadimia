import React, { useEffect, useState } from "react"
import { Moon, Sun } from "lucide-react"
import { IconButton } from "./ui"

export default function ThemeToggle() {
  const [theme, setTheme] = useState<string>(() => localStorage.getItem("theme") || "dark")

  useEffect(() => {
    const html = document.documentElement
    html.classList.toggle("dark", theme === "dark")
    html.classList.toggle("light", theme !== "dark")
    html.style.colorScheme = theme === "dark" ? "dark" : "light"
    localStorage.setItem("theme", theme)
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#09090b" : "#fafafa")
  }, [theme])

  return (
    <IconButton
      label={theme === "dark" ? "Usar tema claro" : "Usar tema escuro"}
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="h-10 w-10"
    >
      {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
    </IconButton>
  )
}
