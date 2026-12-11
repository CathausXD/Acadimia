import React from "react"
import { signOut, type User } from "firebase/auth"
import { LogOut, ShieldCheck } from "lucide-react"
import { auth } from "../firebase"
import ThemeToggle from "./ThemeToggle"
import { Logo } from "./AuthScreen"
import { IconButton } from "./ui"
import { useToast } from "./Toast"

export function Avatar({ name, photo, size = 36 }: { name: string; photo?: string | null; size?: number }) {
  if (photo) {
    return (
      <img
        src={photo}
        alt=""
        referrerPolicy="no-referrer"
        className="rounded-full object-cover ring-2 ring-white dark:ring-zinc-800"
        style={{ width: size, height: size }}
      />
    )
  }
  return (
    <div
      className="grid place-items-center rounded-full bg-gradient-to-br from-cyan-400 to-cyan-700 font-bold text-white"
      style={{ width: size, height: size, fontSize: size * 0.42 }}
    >
      {(name.trim()[0] || "?").toUpperCase()}
    </div>
  )
}

export default function Header({ user, isAdmin }: { user: User; isAdmin: boolean }) {
  const notify = useToast()
  const name = user.displayName || user.email?.split("@")[0] || "Você"

  async function handleLogout() {
    try {
      await signOut(auth)
      notify("Você saiu da conta.", "info")
    } catch {
      notify("Não foi possível sair. Tente de novo.", "error")
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/70 bg-zinc-50/80 backdrop-blur-xl dark:border-white/5 dark:bg-zinc-950/70">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <Logo size={36} />
          <span className="text-xl font-extrabold tracking-tight">Acadimia</span>
        </div>
        <div className="flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          <div className="ml-1 flex items-center gap-2 rounded-full border border-zinc-200 bg-white py-1 pl-1 pr-3 dark:border-white/10 dark:bg-zinc-900">
            <Avatar name={name} photo={user.photoURL} size={30} />
            <span className="hidden max-w-[10rem] truncate text-sm font-medium sm:inline">{name}</span>
            {isAdmin && (
              <span className="flex items-center gap-1 rounded-full bg-cyan-500/10 px-2 py-0.5 text-[11px] font-semibold text-cyan-600 dark:text-cyan-400">
                <ShieldCheck size={12} /> Admin
              </span>
            )}
          </div>
          <IconButton label="Sair" onClick={handleLogout} tone="danger" className="h-10 w-10">
            <LogOut size={19} />
          </IconButton>
        </div>
      </div>
    </header>
  )
}
