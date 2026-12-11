import React, { useEffect, useState } from "react"
import { onAuthStateChanged, type User } from "firebase/auth"
import { Ruler, Scale, ShieldCheck } from "lucide-react"
import { auth } from "./firebase"
import { ensureUserProfile, fetchMeasures, fetchWeights } from "./data"
import type { MeasureEntry, UserProfile, WeightEntry } from "./types"
import AuthScreen from "./components/AuthScreen"
import Header from "./components/Header"
import WeightTab from "./components/WeightTab"
import MeasuresTab from "./components/MeasuresTab"
import AdminPanel from "./components/AdminPanel"
import { Segmented, Spinner } from "./components/ui"
import { useToast } from "./components/Toast"

type Tab = "peso" | "medidas" | "admin"

export default function App() {
  const notify = useToast()
  const [user, setUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [weights, setWeights] = useState<WeightEntry[]>([])
  const [measures, setMeasures] = useState<MeasureEntry[]>([])
  const [loadingData, setLoadingData] = useState(false)
  const [tab, setTab] = useState<Tab>("peso")

  useEffect(() => {
    return onAuthStateChanged(auth, async (current) => {
      setUser(current)
      setAuthReady(true)
      if (!current) {
        setWeights([])
        setMeasures([])
        setProfile(null)
        setTab("peso")
        return
      }

      // Perfil (para o admin): se falhar, o app continua funcionando normalmente.
      ensureUserProfile(current)
        .then(setProfile)
        .catch(() => setProfile(null))

      setLoadingData(true)
      try {
        const [w, m] = await Promise.all([fetchWeights(current.uid), fetchMeasures(current.uid)])
        setWeights(w)
        setMeasures(m)
      } catch {
        notify("Não foi possível carregar seus dados. Confira a internet e recarregue a página.", "error")
      } finally {
        setLoadingData(false)
      }
    })
  }, [notify])

  const isAdmin = profile?.role === "admin"

  if (!authReady) {
    return (
      <div className="grid min-h-screen place-items-center">
        <Spinner className="h-8 w-8" />
      </div>
    )
  }

  if (!user) return <AuthScreen />

  const tabs: { value: Tab; label: React.ReactNode }[] = [
    { value: "peso", label: <><Scale size={16} /> Peso</> },
    { value: "medidas", label: <><Ruler size={16} /> Medidas</> },
  ]
  if (isAdmin) tabs.push({ value: "admin", label: <><ShieldCheck size={16} /> Admin</> })

  return (
    <div className="min-h-screen">
      <Header user={user} isAdmin={isAdmin} />
      <main className="mx-auto max-w-5xl px-4 pb-24 pt-5 sm:px-6">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Olá, {(user.displayName || user.email?.split("@")[0] || "").split(" ")[0]}
            </h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              {tab === "peso" && "Acompanhe a evolução do seu peso."}
              {tab === "medidas" && "Registre as medidas de cada parte do corpo."}
              {tab === "admin" && "Visão geral de todos os usuários (somente leitura)."}
            </p>
          </div>
          <Segmented size="md" value={tab} onChange={setTab} options={tabs} />
        </div>

        {loadingData && tab !== "admin" ? (
          <div className="flex justify-center py-20">
            <Spinner className="h-8 w-8" />
          </div>
        ) : (
          <div key={tab} className="fade-in">
            {tab === "peso" && <WeightTab userId={user.uid} weights={weights} setWeights={setWeights} />}
            {tab === "medidas" && <MeasuresTab userId={user.uid} measures={measures} setMeasures={setMeasures} />}
            {tab === "admin" && isAdmin && <AdminPanel currentUid={user.uid} />}
          </div>
        )}
      </main>
    </div>
  )
}
