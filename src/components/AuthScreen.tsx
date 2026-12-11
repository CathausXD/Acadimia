import React, { useEffect, useState } from "react"
import {
  createUserWithEmailAndPassword,
  getRedirectResult,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
} from "firebase/auth"
import { Dumbbell, Eye, EyeOff, LineChart, Ruler, Scale } from "lucide-react"
import { auth, googleProvider } from "../firebase"
import { Button, Card, cx, inputClass, Segmented } from "./ui"
import ThemeToggle from "./ThemeToggle"
import { useToast } from "./Toast"

const AUTH_ERRORS: Record<string, string> = {
  "auth/invalid-email": "E-mail inválido.",
  "auth/missing-email": "Digite seu e-mail.",
  "auth/missing-password": "Digite a senha.",
  "auth/invalid-credential": "E-mail ou senha incorretos.",
  "auth/invalid-login-credentials": "E-mail ou senha incorretos.",
  "auth/wrong-password": "E-mail ou senha incorretos.",
  "auth/user-not-found": "E-mail ou senha incorretos.",
  "auth/user-disabled": "Esta conta foi desativada.",
  "auth/email-already-in-use": "Este e-mail já tem conta. Use a aba Entrar.",
  "auth/weak-password": "A senha precisa ter pelo menos 6 caracteres.",
  "auth/too-many-requests": "Muitas tentativas. Espere um pouco e tente de novo.",
  "auth/network-request-failed": "Sem conexão. Confira sua internet.",
  "auth/unauthorized-domain": "Este endereço ainda não foi liberado para entrar com Google.",
  "auth/operation-not-allowed": "O login com Google ainda não foi ativado no Firebase.",
  "auth/account-exists-with-different-credential": "Já existe uma conta com este e-mail. Entre com e-mail e senha.",
  "auth/popup-closed-by-user": "",
  "auth/cancelled-popup-request": "",
  "auth/user-cancelled": "",
}

function authMessage(err: unknown): string {
  const code = (err as { code?: string })?.code ?? ""
  if (code in AUTH_ERRORS) return AUTH_ERRORS[code]
  return "Não foi possível entrar agora. Tente de novo."
}

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  )
}

export function Logo({ size = 40 }: { size?: number }) {
  return (
    <div
      className="grid place-items-center rounded-2xl bg-gradient-to-br from-cyan-400 to-cyan-600 text-white shadow-lg shadow-cyan-500/30"
      style={{ width: size, height: size }}
    >
      <Dumbbell size={size * 0.5} />
    </div>
  )
}

export default function AuthScreen() {
  const notify = useToast()
  const [mode, setMode] = useState<"login" | "register">("login")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState<"" | "email" | "google" | "reset">("")

  // Se o login com Google caiu no modo de redirecionamento, mostra o erro (se houver) ao voltar.
  useEffect(() => {
    getRedirectResult(auth).catch((err) => setError(authMessage(err)))
  }, [])

  async function handleEmail(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setBusy("email")
    try {
      if (mode === "login") await signInWithEmailAndPassword(auth, email.trim(), password)
      else await createUserWithEmailAndPassword(auth, email.trim(), password)
    } catch (err) {
      setError(authMessage(err))
    } finally {
      setBusy("")
    }
  }

  async function handleGoogle() {
    setError("")
    setBusy("google")
    try {
      await signInWithPopup(auth, googleProvider)
    } catch (err) {
      const code = (err as { code?: string })?.code
      if (code === "auth/popup-blocked" || code === "auth/operation-not-supported-in-this-environment") {
        await signInWithRedirect(auth, googleProvider).catch((e) => setError(authMessage(e)))
        return
      }
      setError(authMessage(err))
    } finally {
      setBusy("")
    }
  }

  async function handleReset() {
    setError("")
    if (!email.trim()) {
      setError("Digite seu e-mail acima para receber o link.")
      return
    }
    setBusy("reset")
    try {
      await sendPasswordResetEmail(auth, email.trim())
      notify("Enviamos um link para redefinir a senha, se o e-mail tiver conta.", "success")
    } catch (err) {
      setError(authMessage(err))
    } finally {
      setBusy("")
    }
  }

  return (
    <div className="relative grid min-h-screen lg:grid-cols-2">
      <div className="absolute right-4 top-4 z-10">
        <ThemeToggle />
      </div>

      {/* Lado da marca (só em telas grandes) */}
      <div className="relative hidden overflow-hidden bg-zinc-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-cyan-500/30 blur-3xl" />
        <div className="absolute -bottom-40 right-0 h-[28rem] w-[28rem] rounded-full bg-cyan-700/20 blur-3xl" />
        <div className="relative flex items-center gap-3">
          <Logo />
          <span className="text-2xl font-extrabold tracking-tight">Acadimia</span>
        </div>
        <div className="relative max-w-md">
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight">
            Seu progresso,
            <br />
            <span className="bg-gradient-to-r from-cyan-300 to-cyan-500 bg-clip-text text-transparent">medida por medida.</span>
          </h1>
          <p className="mt-4 text-zinc-400">Registre seu peso e as medidas do corpo e veja a evolução em gráficos.</p>
          <ul className="mt-8 space-y-3 text-sm text-zinc-300">
            <li className="flex items-center gap-3"><Scale size={18} className="text-cyan-400" /> Histórico de peso com gráfico</li>
            <li className="flex items-center gap-3"><Ruler size={18} className="text-cyan-400" /> Medidas de 11 partes do corpo</li>
            <li className="flex items-center gap-3"><LineChart size={18} className="text-cyan-400" /> Evolução de cada medida</li>
          </ul>
        </div>
        <div className="relative text-xs text-zinc-500">© {new Date().getFullYear()} Acadimia</div>
      </div>

      {/* Formulário */}
      <div className="flex items-center justify-center px-5 py-16">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex flex-col items-center gap-3 text-center lg:hidden">
            <Logo size={56} />
            <div className="text-3xl font-extrabold tracking-tight">Acadimia</div>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">Seu peso e suas medidas, num só lugar.</p>
          </div>

          <Card className="p-6 sm:p-8">
            <div className="mb-6 flex justify-center">
              <Segmented
                size="md"
                value={mode}
                onChange={(m) => {
                  setMode(m)
                  setError("")
                }}
                options={[
                  { value: "login", label: "Entrar" },
                  { value: "register", label: "Criar conta" },
                ]}
              />
            </div>

            <button
              type="button"
              onClick={handleGoogle}
              disabled={busy !== ""}
              className={cx(
                "flex w-full items-center justify-center gap-3 rounded-xl border border-zinc-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition",
                "hover:bg-zinc-50 active:scale-[0.98] disabled:opacity-60 dark:border-white/10 dark:bg-white dark:text-slate-900 dark:hover:bg-zinc-100"
              )}
            >
              <GoogleLogo />
              {busy === "google" ? "Abrindo o Google..." : "Continuar com Google"}
            </button>

            <div className="my-6 flex items-center gap-3 text-xs text-zinc-400">
              <div className="h-px flex-1 bg-zinc-200 dark:bg-white/10" />
              ou com e-mail
              <div className="h-px flex-1 bg-zinc-200 dark:bg-white/10" />
            </div>

            <form onSubmit={handleEmail} className="flex flex-col gap-3">
              <input
                type="email"
                autoComplete="email"
                placeholder="E-mail"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
                required
              />
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  placeholder={mode === "login" ? "Senha" : "Senha (mínimo 6 caracteres)"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputClass + " pr-12"}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                  aria-label={showPassword ? "Esconder senha" : "Mostrar senha"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {error && (
                <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">{error}</div>
              )}

              <Button type="submit" className="mt-1 w-full" loading={busy === "email"} disabled={busy !== ""}>
                {mode === "login" ? "Entrar" : "Criar conta"}
              </Button>

              {mode === "login" && (
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={busy !== ""}
                  className="mx-auto mt-1 text-sm font-medium text-cyan-600 hover:underline dark:text-cyan-400"
                >
                  {busy === "reset" ? "Enviando..." : "Esqueci minha senha"}
                </button>
              )}
            </form>
          </Card>
        </div>
      </div>
    </div>
  )
}
