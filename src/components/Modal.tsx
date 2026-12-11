import React, { useEffect, useState } from "react"
import { X } from "lucide-react"
import { Button, IconButton, inputClass } from "./ui"
import { today } from "../lib/dates"

export function Modal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean
  title: string
  onClose: () => void
  children: React.ReactNode
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div
      className="fade-in fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 backdrop-blur-sm sm:items-center"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="pop-in w-full max-w-sm rounded-3xl border border-zinc-200 bg-white p-6 text-slate-900 shadow-2xl dark:border-white/10 dark:bg-zinc-900 dark:text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold">{title}</h2>
          <IconButton label="Fechar" onClick={onClose}>
            <X size={18} />
          </IconButton>
        </div>
        {children}
      </div>
    </div>
  )
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Excluir",
  onConfirm,
  onClose,
}: {
  open: boolean
  title: string
  message: React.ReactNode
  confirmLabel?: string
  onConfirm: () => Promise<void> | void
  onClose: () => void
}) {
  const [busy, setBusy] = useState(false)
  return (
    <Modal open={open} title={title} onClose={onClose}>
      <p className="mb-6 text-sm text-zinc-600 dark:text-zinc-300">{message}</p>
      <div className="flex gap-3">
        <Button variant="secondary" className="flex-1" onClick={onClose}>
          Cancelar
        </Button>
        <Button
          variant="danger"
          className="flex-1"
          loading={busy}
          onClick={async () => {
            setBusy(true)
            try {
              await onConfirm()
            } finally {
              setBusy(false)
            }
          }}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  )
}

/** Modal de edição de um registro (valor + data), usado no peso e nas medidas. */
export function EditEntryModal({
  open,
  title,
  unit,
  initialValue,
  initialDate,
  onSave,
  onClose,
}: {
  open: boolean
  title: string
  unit: string
  initialValue: string
  initialDate: string
  onSave: (value: string, date: string) => Promise<void>
  onClose: () => void
}) {
  const [value, setValue] = useState(initialValue)
  const [date, setDate] = useState(initialDate)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (open) {
      setValue(initialValue)
      setDate(initialDate)
    }
  }, [open, initialValue, initialDate])

  return (
    <Modal open={open} title={title} onClose={onClose}>
      <form
        className="flex flex-col gap-3"
        onSubmit={async (e) => {
          e.preventDefault()
          if (!value || !date) return
          setBusy(true)
          try {
            await onSave(value, date)
          } finally {
            setBusy(false)
          }
        }}
      >
        <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          Valor
          <div className="relative mt-1">
            <input
              autoFocus
              type="text"
              inputMode="decimal"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className={inputClass + " pr-12"}
            />
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-zinc-400">{unit}</span>
          </div>
        </label>
        <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          Data
          <input
            type="date"
            value={date}
            max={today()}
            onChange={(e) => setDate(e.target.value)}
            className={inputClass + " mt-1"}
          />
        </label>
        <Button type="submit" className="mt-2" loading={busy} disabled={!value || !date}>
          Salvar alterações
        </Button>
      </form>
    </Modal>
  )
}
