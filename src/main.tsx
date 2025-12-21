import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

// Aplicar tema salvo ao carregar
const savedTheme = localStorage.getItem("theme") || "dark"
if (savedTheme === "dark") {
  document.documentElement.classList.add("dark")
  document.documentElement.classList.remove("light")
} else {
  document.documentElement.classList.add("light")
  document.documentElement.classList.remove("dark")
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
