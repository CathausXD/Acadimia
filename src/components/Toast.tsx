import React, { createContext, useCallback, useContext, useState } from "react"
import { AlertCircle, Check, Info } from "lucide-react"
import { cx } from "./ui"

type Tone = "success" | "error" | "info"
type ToastItem = { id: number; message: string; tone: Tone }
type Notify = (message: string, tone?: Tone) => void

const ToastContext = createContext<Notify>(() => {})

export function useToast() {
  return useContext(ToastContext)
}

let nextId = 1

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const notify = useCallback<Notify>((message, tone = "info") => {
    const id = nextId++
    setToasts((prev) => [...prev, { id, message, tone }])
    window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500)
  }, [])

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={cx(
              "toast-in pointer-events-auto flex max-w-sm items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium shadow-xl",
              "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
            )}
          >
            <span
              className={cx(
                "grid h-6 w-6 shrink-0 place-items-center rounded-full",
                t.tone === "success" && "bg-emerald-500 text-white",
                t.tone === "error" && "bg-red-500 text-white",
                t.tone === "info" && "bg-cyan-500 text-white"
              )}
            >
              {t.tone === "success" ? <Check size={14} /> : t.tone === "error" ? <AlertCircle size={14} /> : <Info size={14} />}
            </span>
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
