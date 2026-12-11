import React from "react"
import ReactDOM from "react-dom/client"
import App from "./App"
import { ToastProvider } from "./components/Toast"
import "./index.css"

// Aplica o tema salvo antes de desenhar a tela (evita piscar).
const savedTheme = localStorage.getItem("theme") || "dark"
document.documentElement.classList.toggle("dark", savedTheme === "dark")
document.documentElement.classList.toggle("light", savedTheme !== "dark")
document.documentElement.style.colorScheme = savedTheme === "dark" ? "dark" : "light"

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ToastProvider>
      <App />
    </ToastProvider>
  </React.StrictMode>
)

// Instala o app offline (PWA) só na versão publicada.
if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/service-worker.js").catch(() => {})
  })
}
