import React from "react"
import { Loader2 } from "lucide-react"

export function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ")
}

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div
      className={cx(
        "rounded-3xl border border-zinc-200/80 bg-white/80 shadow-sm shadow-zinc-900/5 backdrop-blur",
        "dark:border-white/10 dark:bg-zinc-900/60 dark:shadow-black/20",
        className
      )}
    >
      {children}
    </div>
  )
}

export const inputClass = cx(
  "w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-base text-slate-900 placeholder:text-zinc-400",
  "outline-none transition focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-50",
  "dark:border-white/10 dark:bg-zinc-950/60 dark:text-white dark:placeholder:text-zinc-500"
)

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger"
  loading?: boolean
}

export function Button({ variant = "primary", loading, className, children, disabled, ...rest }: ButtonProps) {
  const variants = {
    primary:
      "bg-gradient-to-br from-cyan-400 to-cyan-600 text-white shadow-lg shadow-cyan-500/25 hover:brightness-110",
    secondary:
      "border border-zinc-300 bg-white text-slate-800 hover:bg-zinc-50 dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700",
    ghost: "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-white/5",
    danger: "bg-red-600 text-white shadow-lg shadow-red-600/20 hover:bg-red-500",
  }
  return (
    <button
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition active:scale-[0.98]",
        "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-500/30 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100",
        variants[variant],
        className
      )}
      disabled={disabled || loading}
      {...rest}
    >
      {loading && <Loader2 size={16} className="animate-spin" />}
      {children}
    </button>
  )
}

export function IconButton({
  label,
  tone = "default",
  className,
  children,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string; tone?: "default" | "danger" }) {
  return (
    <button
      aria-label={label}
      title={label}
      className={cx(
        "grid h-9 w-9 place-items-center rounded-full transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-500/30",
        tone === "danger"
          ? "text-zinc-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400"
          : "text-zinc-400 hover:bg-cyan-50 hover:text-cyan-600 dark:hover:bg-cyan-500/10 dark:hover:text-cyan-400",
        className
      )}
      {...rest}
    >
      {children}
    </button>
  )
}

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cx("animate-spin text-cyan-500", className)} />
}

export function SectionTitle({ icon, title, right }: { icon?: React.ReactNode; title: string; right?: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
        {icon && <span className="text-cyan-500">{icon}</span>}
        {title}
      </h2>
      {right}
    </div>
  )
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  size = "sm",
}: {
  value: T
  options: { value: T; label: React.ReactNode }[]
  onChange: (v: T) => void
  size?: "sm" | "md"
}) {
  return (
    <div className="inline-flex rounded-xl bg-zinc-100 p-1 dark:bg-white/5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={cx(
            "flex items-center gap-2 rounded-lg font-semibold transition",
            size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm sm:px-5",
            value === o.value
              ? "bg-white text-cyan-600 shadow-sm dark:bg-zinc-800 dark:text-cyan-400"
              : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function StatCard({ label, value, hint }: { label: string; value: React.ReactNode; hint?: React.ReactNode }) {
  return (
    <Card className="p-4 sm:p-5">
      <div className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">{label}</div>
      <div className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white sm:text-3xl">{value}</div>
      {hint && <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{hint}</div>}
    </Card>
  )
}

export function EmptyState({ icon, title, text }: { icon?: React.ReactNode; title: string; text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-10 text-center">
      {icon && <div className="mb-1 grid h-12 w-12 place-items-center rounded-2xl bg-cyan-500/10 text-cyan-500">{icon}</div>}
      <div className="font-semibold text-slate-800 dark:text-zinc-200">{title}</div>
      {text && <div className="max-w-xs text-sm text-zinc-500 dark:text-zinc-400">{text}</div>}
    </div>
  )
}
