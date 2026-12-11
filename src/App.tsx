import React, { useState, useEffect } from "react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { Pencil, Trash, X } from "lucide-react"
import ThemeToggle from "./components/ThemeToggle"
import { auth, db } from "./firebase" // Import Firestore
import { onAuthStateChanged, signOut, signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth"
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc, query, where } from "firebase/firestore" // Firestore imports

type MeasureEntry = { id: string, value: string, date: string }
type MeasuresType = { [part: string]: MeasureEntry[] }
type WeightEntry = { id: string, value: number, date: string, userId: string }

export default function App() {     
  // --------------- Para controlar usuário
  const [user, setUser] = useState<any>(null)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [authError, setAuthError] = useState("")
  
  useEffect(() => {
    // Aplicar tema ao carregar
    const savedTheme = localStorage.getItem("theme") || "dark"
    if (savedTheme === "dark") {
      document.documentElement.classList.add("dark")
    } else {
      document.documentElement.classList.remove("dark")
    }
  }, [])
  
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      if (currentUser) {
        fetchWeights(currentUser.uid)
        fetchMeasures(currentUser.uid)
      }
    })
    return () => unsubscribe()
  }, [])

  const handleLogin = async () => {
    try {
      await signInWithEmailAndPassword(auth, email, password)
      setAuthError("")
    } catch (err: any) {
      setAuthError(err.message)
    }
  }

  const handleRegister = async () => {
    try {
      await createUserWithEmailAndPassword(auth, email, password)
      setAuthError("")
    } catch (err: any) {
      setAuthError(err.message)
    }
  }

  const handleLogout = async () => {
    await signOut(auth)
  }
  
  // ---------------- PESO ----------------
  const [weight, setWeight] = useState("")
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0])
  const [weights, setWeights] = useState<WeightEntry[]>([])
  const [editWeightId, setEditWeightId] = useState<string | null>(null)
  const [editWeightValue, setEditWeightValue] = useState("")
  const [editWeightDate, setEditWeightDate] = useState("")
  const [showAllWeights, setShowAllWeights] = useState(false)
  const [weightChartExpanded, setWeightChartExpanded] = useState(false)

  const fetchWeights = async (userId: string) => {
    const weightsRef = collection(db, "weights")
    const q = query(weightsRef, where("userId", "==", userId))
    const snapshot = await getDocs(q)
    const fetchedWeights = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as WeightEntry))
    setWeights(fetchedWeights)
  }

  const addWeight = async () => {
    if (!weight) return
    const newEntry = { date: date || new Date().toISOString().split("T")[0], value: parseFloat(weight), userId: user.uid }
    const docRef = await addDoc(collection(db, "weights"), newEntry)
    setWeights([{ id: docRef.id, ...newEntry }, ...weights])
    setWeight("")
    setDate(new Date().toISOString().split("T")[0])
  }

  const deleteWeight = async (id: string) => {
    await deleteDoc(doc(db, "weights", id))
    setWeights(weights.filter(w => w.id !== id))
  }

  const closeWeightEdit = () => {
    setEditWeightId(null)
    setEditWeightValue("")
    setEditWeightDate("")
  }

  const saveEdit = async () => {
    if (!editWeightId || !editWeightValue || !editWeightDate) return
    const updated = { date: editWeightDate, value: parseFloat(editWeightValue) }
    await updateDoc(doc(db, "weights", editWeightId), updated)
    setWeights(prev => prev.map(w => (w.id === editWeightId ? { ...w, ...updated } : w)))
    closeWeightEdit()
  }

  // ---------------- MEDIDAS ----------------
  const [selectedPart, setSelectedPart] = useState("")
  const [measure, setMeasure] = useState("")
  const [measureDate, setMeasureDate] = useState(() => new Date().toISOString().split("T")[0])
  const [measures, setMeasures] = useState<MeasuresType>({})
  const [editMeasureIdx, setEditMeasureIdx] = useState<number | null>(null)
  const [editMeasureValue, setEditMeasureValue] = useState("")
  const [editMeasureDate, setEditMeasureDate] = useState("")

  const fetchMeasures = async (userId: string) => {
    const measuresRef = collection(db, "measures")
    const q = query(measuresRef, where("userId", "==", userId))
    const snapshot = await getDocs(q)
    const fetchedMeasures: MeasuresType = {}
    snapshot.docs.forEach(doc => {
      const data = doc.data()
      if (!fetchedMeasures[data.part]) fetchedMeasures[data.part] = []
      fetchedMeasures[data.part].push({ id: doc.id, value: data.value, date: data.date })
    })
    setMeasures(fetchedMeasures)
  }

  const addMeasure = async () => {
    if (!selectedPart || !measure) return
    const entry = { value: measure, date: measureDate, part: selectedPart, userId: user.uid }
    const docRef = await addDoc(collection(db, "measures"), entry)
    setMeasures(prev => ({
      ...prev,
      [selectedPart]: prev[selectedPart] ? [{ id: docRef.id, ...entry }, ...prev[selectedPart]] : [{ id: docRef.id, ...entry }]
    }))
    setMeasure("")
    setMeasureDate(new Date().toISOString().split("T")[0])
  }

  const deleteMeasureEntry = async (part: string, idx: number) => {
    const measureId = measures[part][idx].id
    await deleteDoc(doc(db, "measures", measureId))
    setMeasures(prev => {
      const updated = { ...prev }
      updated[part] = updated[part].filter((_, i) => i !== idx)
      if (updated[part].length === 0) delete updated[part]
      return updated
    })
  }

  const saveMeasureEdit = async () => {
    if (!selectedPart || editMeasureIdx === null || !editMeasureValue || !editMeasureDate) return
    const measureId = measures[selectedPart][editMeasureIdx].id
    const updated = { value: editMeasureValue, date: editMeasureDate }
    await updateDoc(doc(db, "measures", measureId), updated)
    setMeasures(prev => {
      const updatedMeasures = { ...prev }
      updatedMeasures[selectedPart][editMeasureIdx] = { ...updatedMeasures[selectedPart][editMeasureIdx], ...updated }
      return updatedMeasures
    })
    setEditMeasureIdx(null)
    setEditMeasureValue("")
    setEditMeasureDate("")
  }

  // ---------------- UI ----------------
  const [tab, setTab] = useState("peso")

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 transition-colors bg-white text-slate-900 dark:bg-neutral-950 dark:text-white">
        <h1 className="text-3xl font-bold text-[#06b6d4]">Login</h1>
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="px-4 py-2 rounded-lg bg-white border border-zinc-300 w-64 text-slate-900 dark:bg-neutral-800 dark:border-zinc-700 dark:text-white" />
        <input type="password" placeholder="Senha" value={password} onChange={(e) => setPassword(e.target.value)} className="px-4 py-2 rounded-lg bg-white border border-zinc-300 w-64 text-slate-900 dark:bg-neutral-800 dark:border-zinc-700 dark:text-white" />
        {authError && <span className="text-red-500 text-sm">{authError}</span>}
        <div className="flex gap-4">
          <button onClick={handleLogin} className="bg-[#06b6d4] text-black px-6 py-2 rounded-lg font-bold hover:opacity-90 transition">Entrar</button>
          <button onClick={handleRegister} className="bg-zinc-700 text-white px-6 py-2 rounded-lg font-bold hover:opacity-90 transition">Registrar</button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto p-6 flex flex-col gap-8 min-h-screen transition-colors bg-white text-slate-900 dark:bg-neutral-950 dark:text-white">
      {/* Header com botão de tema */}
        <div className="flex justify-between items-center">
  <h1 className="text-4xl font-extrabold text-[#06b6d4] drop-shadow-lg"> Acadimia</h1>
  <div className="flex gap-4 items-center">
    <ThemeToggle />
    <button
      onClick={async () => {
        try {
          await signOut(auth);
          alert("Deslogado com sucesso!");
        } catch (err) {
          console.error(err);
          alert("Erro ao deslogar");
        }
      }}
      className="bg-red-600 hover:bg-red-500 px-4 py-2 rounded-lg text-white font-bold transition"
    >
      Logout
    </button>
  </div>
</div>
      

      {/* Tabs */}
      <div className="flex gap-4 justify-center">
        {[
          { key: "peso", label: "Peso", icon: <svg width="22" height="22" fill="none" viewBox="0 0 24 24"><path d="M3 17l6-6 4 4 8-8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/><circle cx="3" cy="17" r="2" fill="currentColor"/><circle cx="9" cy="11" r="2" fill="currentColor"/><circle cx="13" cy="15" r="2" fill="currentColor"/><circle cx="21" cy="7" r="2" fill="currentColor"/></svg> },
          { key: "medidas", label: "Medidas", icon: <svg width="22" height="22" fill="none" viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="10" rx="3" stroke="currentColor" strokeWidth="2.5"/><path d="M7 7v10" stroke="currentColor" strokeWidth="2.5"/><path d="M17 7v10" stroke="currentColor" strokeWidth="2.5"/></svg> }
        ].map((tabItem) => (
          <button
            key={tabItem.key}
            className={`flex items-center gap-2 px-6 py-2 rounded-2xl font-bold text-lg shadow-lg transition-all border-2 ${
              tab === tabItem.key
                ? "bg-[#06b6d4] text-black border-[#06b6d4] scale-105 shadow-cyan-500/30"
                : "bg-white text-zinc-700 border-zinc-200 hover:bg-cyan-50 hover:border-[#06b6d4] hover:text-[#06b6d4] dark:bg-zinc-900 dark:text-zinc-300 dark:border-zinc-700 dark:hover:bg-zinc-800"
            }`}
            onClick={() => setTab(tabItem.key)}
          >
            <span className={tab === tabItem.key ? "text-black" : "text-[#06b6d4]"}>{tabItem.icon}</span>
            <span>{tabItem.label}</span>
          </button>
        ))}
      </div>

      {/* Conteúdo das abas */}
      {tab === "peso" && (
        <div className="space-y-8">
          {/* Adicionar peso */}
          <div className="flex flex-col sm:flex-row gap-3 items-center bg-white/90 dark:bg-gradient-to-r dark:from-zinc-900 dark:via-zinc-800 dark:to-zinc-900 p-5 rounded-2xl shadow-xl border border-zinc-200 dark:border-zinc-700/60">
            <div className="flex-1 flex flex-col sm:flex-row gap-3 w-full">
              <div className="relative flex-1">
          <input
            type="number"
            placeholder="Peso (kg)"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            className="w-full px-4 py-3 pr-12 rounded-lg bg-white text-slate-900 border border-zinc-300 focus:outline-none focus:ring-2 focus:ring-[#06b6d4] transition dark:bg-neutral-800 dark:text-white dark:border-zinc-700"
            min="0"
            step="0.1"
            inputMode="decimal"
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 text-sm pointer-events-none">kg</span>
              </div>
              <div className="relative">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-4 py-3 rounded-lg bg-white text-slate-900 border border-zinc-300 focus:outline-none focus:ring-2 focus:ring-[#06b6d4] transition dark:bg-neutral-800 dark:text-white dark:border-zinc-700"
            max={new Date().toISOString().split("T")[0]}
          />
              </div>
            </div>
            <button
              onClick={addWeight}
              className="flex items-center gap-2 bg-[#06b6d4] text-black font-bold px-6 py-3 rounded-lg hover:opacity-90 hover:scale-105 transition shadow-lg active:scale-100"
              disabled={!weight}
            >
              <span className="hidden sm:inline">Adicionar</span>
              <span className="sm:hidden text-lg">+</span>
            </button>
          </div>

              {/* Gráfico Moderno */}
              <div className="h-64 bg-white/90 dark:bg-gradient-to-br dark:from-zinc-900 dark:via-zinc-800 dark:to-zinc-900 rounded-2xl shadow-2xl p-4 flex flex-col justify-between border border-zinc-200 dark:border-zinc-700/60 relative">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-lg font-bold text-[#06b6d4] flex items-center gap-2">
                    <svg width="22" height="22" fill="none" viewBox="0 0 24 24"><path d="M3 17l6-6 4 4 8-8" stroke="#06b6d4" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/><circle cx="3" cy="17" r="2" fill="#06b6d4"/><circle cx="9" cy="11" r="2" fill="#06b6d4"/><circle cx="13" cy="15" r="2" fill="#06b6d4"/><circle cx="21" cy="7" r="2" fill="#06b6d4"/></svg>
                    Evolução do Peso
                  </span>
                  <div className="flex items-center gap-2 text-xs text-zinc-400">
                    {weights.length > 10 && (
                      <button
                        type="button"
                        onClick={() => setWeightChartExpanded(prev => !prev)}
                        className="text-[#06b6d4] font-semibold hover:opacity-80"
                      >
                        {weightChartExpanded ? "Ver menos" : "Ver mais"}
                      </button>
                    )}
                    <span>
                      {weights.length > 0
                        ? `Última: ${(() => {
                            const [y, m, d] = weights[0].date.split("-")
                            return `${d}/${m}/${y.slice(-2)}`
                          })()}`
                        : "Sem dados"}
                    </span>
                  </div>
                </div>
                <ResponsiveContainer width="100%" height="90%">
                  <LineChart
                    data={[...weights]
                      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                      .slice(-1 * (weightChartExpanded ? 15 : 10))}
                    margin={{ top: 10, right: 20, left: 10, bottom: 10 }}
                  >
                    <defs>
                      <linearGradient id="weightGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.7} />
                        <stop offset="100%" stopColor="#06b6d4" stopOpacity={0.1} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <XAxis
                      dataKey="date"
                      stroke="#aaa"
                      tick={{ fontSize: 12, fill: "#aaa" }}
                      tickFormatter={(date: string) => {
                        const [year, month, day] = date.split("-")
                        return `${day}/${month}`
                      }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      stroke="#aaa"
                      tick={{ fontSize: 12, fill: "#aaa" }}
                      axisLine={false}
                      tickLine={false}
                      width={40}
                      domain={weights.length > 0
                        ? [
                            Math.floor(Math.min(...weights.map(w => w.value)) - 1),
                            Math.ceil(Math.max(...weights.map(w => w.value)) + 0)
                          ]
                        : [0, 100]
                      }
                    />
                    <Tooltip
                      contentStyle={{
                        background: "#18181b",
                        border: "1px solid #06b6d4",
                        borderRadius: 12,
                        color: "#fff",
                      }}
                      labelStyle={{ color: "#06b6d4", fontWeight: 700 }}
                      labelFormatter={(date: string) => {
                        const [year, month, day] = date.split("-");
                        return `Data: ${day}/${month}/${year}`;
                      }}
                      formatter={(value: number) => [`${value} kg`, "Peso"]}
                    />
                    <Line
                      type="monotone"
                      dataKey="value"
                      name="Peso"
                      stroke="#06b6d4"
                      strokeWidth={3}
                      dot={{ r: 5, fill: "#06b6d4", stroke: "#fff", strokeWidth: 2 }}
                      activeDot={{ r: 8, fill: "url(#weightGradient)" }}
                      fill="url(#weightGradient)"
                    />
                  </LineChart>
                </ResponsiveContainer>
                {weights.length === 0 && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <span className="text-zinc-500 text-base">Adicione seu peso para ver o gráfico</span>
                  </div>
                )}
              </div>

              {/* Histórico */}
              <div className="space-y-3">
                {[...weights]
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                  .slice(0, showAllWeights ? weights.length : 5)
                  .map((entry, index) => (
                    <div
                      key={entry.id}
                      className="flex justify-between items-center bg-white/95 dark:bg-gradient-to-r dark:from-zinc-900 dark:via-zinc-800 dark:to-zinc-900 px-6 py-4 rounded-2xl shadow-lg hover:scale-[1.02] hover:shadow-xl transition-all border border-zinc-200 dark:border-zinc-700/60"
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex flex-col items-start">
                          <span className="text-xs text-zinc-400 font-semibold tracking-wide">
                            {(() => {
                              const [year, month, day] = entry.date.split("-")
                              return `${day}/${month}/${year.slice(-2)}`
                            })()}
                          </span>
                          <span className="text-2xl font-bold text-[#06b6d4] drop-shadow-sm">
                            {entry.value}
                            <span className="text-base font-medium text-zinc-400 ml-1">kg</span>
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => deleteWeight(entry.id)}
                          className="rounded-full p-2 bg-white border border-zinc-200 text-red-500 hover:bg-red-50 transition dark:bg-zinc-900 dark:border-zinc-700 dark:text-red-400 hover:dark:bg-red-500/20 shadow"
                          aria-label="Excluir"
                        >
                          <Trash size={20} />
                        </button>
                        <button
                          className="rounded-full p-2 bg-white border border-zinc-200 text-[#06b6d4] hover:bg-cyan-50 transition dark:bg-zinc-900 dark:border-zinc-700 hover:dark:bg-cyan-500/20 shadow"
                          onClick={() => {
                            setEditWeightId(entry.id)
                            setEditWeightValue(entry.value.toString())
                            setEditWeightDate(entry.date)
                          }}
                          aria-label="Editar"
                        >
                          <Pencil size={20} />
                        </button>
                      </div>
                    </div>
                  ))}
                {weights.length > 5 && !showAllWeights && (
                  <button
                    type="button"
                    onClick={() => setShowAllWeights(true)}
                    className="w-full mt-4 bg-[#06b6d4] text-black font-bold px-6 py-2 rounded-lg hover:opacity-90 transition"
                  >
                    Ver mais ({weights.length - 5} entradas)
                  </button>
                )}
                {weights.length > 5 && showAllWeights && (
                  <button
                    type="button"
                    onClick={() => setShowAllWeights(false)}
                    className="w-full mt-4 bg-zinc-700 text-white font-bold px-6 py-2 rounded-lg hover:opacity-90 transition"
                  >
                    Ver menos
                  </button>
                )}
              </div>
        </div>
      )}

      {tab === "medidas" && (
        <div className="space-y-8">
          {/* Boneco SVG */}
          <div className="flex justify-center">
        <div className="relative group [--body-fill:#e5e7eb] [--body-stroke:#9ca3af] dark:[--body-fill:#23272e] dark:[--body-stroke:#374151]">
          <svg width="220" height="440" viewBox="0 0 200 420" className="cursor-pointer drop-shadow-xl transition-all duration-300">
            {/* Glow highlight */}
            <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
            </defs>
            {/* Cabeça */}
            <circle
          cx="100" cy="45" r="25"
          fill="var(--body-fill)"
          stroke="var(--body-stroke)"
          strokeWidth={2}
          className="transition-all duration-200 pointer-events-none"
            />
            {/* Peito */}
            <rect
          x="70" y="80" width="60" height="45" rx="12"
          fill={selectedPart==="Peito"?"#06b6d4":"var(--body-fill)"}
          stroke={selectedPart==="Peito"?"#06b6d4":"var(--body-stroke)"}
          strokeWidth={selectedPart==="Peito"?4:2}
          filter={selectedPart==="Peito"?"url(#glow)":undefined}
          onClick={() => setSelectedPart("Peito")}
          className="transition-all duration-200"
            />
            {/* Tronco */}
            <rect
          x="70" y="125" width="60" height="70" rx="16"
          fill={selectedPart==="Tronco"?"#06b6d4":"var(--body-fill)"}
          stroke={selectedPart==="Tronco"?"#06b6d4":"var(--body-stroke)"}
          strokeWidth={selectedPart==="Tronco"?4:2}
          filter={selectedPart==="Tronco"?"url(#glow)":undefined}
          onClick={() => setSelectedPart("Tronco")}
          className="transition-all duration-200"
            />
            {/* Gluteo */}
            <rect
          x="70" y="195" width="60" height="30" rx="14"
          fill={selectedPart==="Gluteo"?"#06b6d4":"var(--body-fill)"}
          stroke={selectedPart==="Gluteo"?"#06b6d4":"var(--body-stroke)"}
          strokeWidth={selectedPart==="Gluteo"?4:2}
          filter={selectedPart==="Gluteo"?"url(#glow)":undefined}
          onClick={() => setSelectedPart("Gluteo")}
          className="transition-all duration-200"
            />
            {/* Braços */}
            <rect
          x="40" y="80" width="25" height="70" rx="14"
          fill={selectedPart==="Braço esquerdo"?"#06b6d4":"var(--body-fill)"}
          stroke={selectedPart==="Braço esquerdo"?"#06b6d4":"var(--body-stroke)"}
          strokeWidth={selectedPart==="Braço esquerdo"?4:2}
          filter={selectedPart==="Braço esquerdo"?"url(#glow)":undefined}
          onClick={() => setSelectedPart("Braço esquerdo")}
          className="transition-all duration-200"
            />
            <rect
          x="135" y="80" width="25" height="70" rx="14"
          fill={selectedPart==="Braço direito"?"#06b6d4":"var(--body-fill)"}
          stroke={selectedPart==="Braço direito"?"#06b6d4":"var(--body-stroke)"}
          strokeWidth={selectedPart==="Braço direito"?4:2}
          filter={selectedPart==="Braço direito"?"url(#glow)":undefined}
          onClick={() => setSelectedPart("Braço direito")}
          className="transition-all duration-200"
            />
            {/* Antebraços */}
            <rect
          x="40" y="150" width="25" height="60" rx="12"
          fill={selectedPart==="Antebraço esquerdo"?"#06b6d4":"var(--body-fill)"}
          stroke={selectedPart==="Antebraço esquerdo"?"#06b6d4":"var(--body-stroke)"}
          strokeWidth={selectedPart==="Antebraço esquerdo"?4:2}
          filter={selectedPart==="Antebraço esquerdo"?"url(#glow)":undefined}
          onClick={() => setSelectedPart("Antebraço esquerdo")}
          className="transition-all duration-200"
            />
            <rect
          x="135" y="150" width="25" height="60" rx="12"
          fill={selectedPart==="Antebraço direito"?"#06b6d4":"var(--body-fill)"}
          stroke={selectedPart==="Antebraço direito"?"#06b6d4":"var(--body-stroke)"}
          strokeWidth={selectedPart==="Antebraço direito"?4:2}
          filter={selectedPart==="Antebraço direito"?"url(#glow)":undefined}
          onClick={() => setSelectedPart("Antebraço direito")}
          className="transition-all duration-200"
            />
            {/* Coxas */}
            <rect
          x="75" y="230" width="25" height="80" rx="14"
          fill={selectedPart==="Coxa esquerda"?"#06b6d4":"var(--body-fill)"}
          stroke={selectedPart==="Coxa esquerda"?"#06b6d4":"var(--body-stroke)"}
          strokeWidth={selectedPart==="Coxa esquerda"?4:2}
          filter={selectedPart==="Coxa esquerda"?"url(#glow)":undefined}
          onClick={() => setSelectedPart("Coxa esquerda")}
          className="transition-all duration-200"
            />
            <rect
          x="100" y="230" width="25" height="80" rx="14"
          fill={selectedPart==="Coxa direita"?"#06b6d4":"var(--body-fill)"}
          stroke={selectedPart==="Coxa direita"?"#06b6d4":"var(--body-stroke)"}
          strokeWidth={selectedPart==="Coxa direita"?4:2}
          filter={selectedPart==="Coxa direita"?"url(#glow)":undefined}
          onClick={() => setSelectedPart("Coxa direita")}
          className="transition-all duration-200"
            />
            {/* Panturrilhas */}
            <rect
          x="75" y="310" width="25" height="60" rx="12"
          fill={selectedPart==="Panturrilha esquerda"?"#06b6d4":"var(--body-fill)"}
          stroke={selectedPart==="Panturrilha esquerda"?"#06b6d4":"var(--body-stroke)"}
          strokeWidth={selectedPart==="Panturrilha esquerda"?4:2}
          filter={selectedPart==="Panturrilha esquerda"?"url(#glow)":undefined}
          onClick={() => setSelectedPart("Panturrilha esquerda")}
          className="transition-all duration-200"
            />
            <rect
          x="100" y="310" width="25" height="60" rx="12"
          fill={selectedPart==="Panturrilha direita"?"#06b6d4":"var(--body-fill)"}
          stroke={selectedPart==="Panturrilha direita"?"#06b6d4":"var(--body-stroke)"}
          strokeWidth={selectedPart==="Panturrilha direita"?4:2}
          filter={selectedPart==="Panturrilha direita"?"url(#glow)":undefined}
          onClick={() => setSelectedPart("Panturrilha direita")}
          className="transition-all duration-200"
            />
          </svg>
          <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[#06b6d4] text-lg font-bold min-w-[120px] text-center pointer-events-none select-none drop-shadow-lg">
            {selectedPart ? selectedPart : "Selecione uma parte"}
          </div>
        </div>
          </div>

          {/* Formulário medida */}
          <div className="flex flex-col sm:flex-row gap-3 items-center bg-white/90 dark:bg-gradient-to-r dark:from-zinc-900 dark:via-zinc-800 dark:to-zinc-900 p-5 rounded-2xl shadow-xl border border-zinc-200 dark:border-zinc-700/60">
            <input
              type="number"
              placeholder={`Medida de ${selectedPart || "parte"} (cm)`}
              value={measure}
              onChange={(e) => setMeasure(e.target.value)}
              className="flex-1 px-4 py-3 pr-12 rounded-lg bg-white text-slate-900 border border-zinc-300 focus:outline-none focus:ring-2 focus:ring-[#06b6d4] transition dark:bg-neutral-800 dark:text-white dark:border-zinc-700"
              min="0"
              step="0.1"
              inputMode="decimal"
              disabled={!selectedPart}
            />
            <input
              type="date"
              value={measureDate}
              onChange={(e) => setMeasureDate(e.target.value)}
              className="px-4 py-3 rounded-lg bg-white text-slate-900 border border-zinc-300 focus:outline-none focus:ring-2 focus:ring-[#06b6d4] transition dark:bg-neutral-800 dark:text-white dark:border-zinc-700"
              max={new Date().toISOString().split("T")[0]}
              disabled={!selectedPart}
            />
            <button
              onClick={addMeasure}
              className={`flex items-center gap-2 bg-[#06b6d4] text-black font-bold px-6 py-3 rounded-lg hover:opacity-90 hover:scale-105 transition shadow-lg active:scale-100 ${!selectedPart || !measure ? "opacity-60 cursor-not-allowed" : ""}`}
              disabled={!selectedPart || !measure}
            >
              <span className="hidden sm:inline">Salvar</span>
              <span className="sm:hidden text-lg">+</span>
            </button>
          </div>

          {/* Histórico medidas */}
          <div className="space-y-3">
            {!selectedPart && (
              <div className="flex items-center justify-center text-zinc-500 text-base py-8">
                Selecione uma parte do corpo para ver o histórico.
              </div>
            )}
            {selectedPart && (!measures[selectedPart] || measures[selectedPart].length === 0) && (
              <div className="flex items-center justify-center text-zinc-500 text-base py-8">
                Nenhuma medida cadastrada para {selectedPart}.
              </div>
            )}
            {selectedPart && measures[selectedPart] && measures[selectedPart].map((entry, idx) => (
              <div
                key={idx}
                className="flex justify-between items-center bg-white/95 dark:bg-gradient-to-r dark:from-zinc-900 dark:via-zinc-800 dark:to-zinc-900 px-6 py-4 rounded-2xl shadow-lg hover:scale-[1.02] hover:shadow-xl transition-all border border-zinc-200 dark:border-zinc-700/60"
              >
                <div className="flex flex-col">
                  <span className="text-xs text-zinc-400 font-semibold tracking-wide">
                    {(() => {
                      const [year, month, day] = entry.date.split("-")
                      return `${day}/${month}/${year.slice(-2)}`
                    })()}
                  </span>
                  <span className="text-2xl font-bold text-[#06b6d4] drop-shadow-sm">
                    {entry.value}
                    <span className="text-base font-medium text-zinc-400 ml-1">cm</span>
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => deleteMeasureEntry(selectedPart, idx)}
                    className="rounded-full p-2 bg-white border border-zinc-200 text-red-500 hover:bg-red-50 transition dark:bg-zinc-900 dark:border-zinc-700 dark:text-red-400 hover:dark:bg-red-500/20 shadow"
                    aria-label="Excluir"
                  >
                    <Trash size={20} />
                  </button>
                  <button
                    className="rounded-full p-2 bg-white border border-zinc-200 text-[#06b6d4] hover:bg-cyan-50 transition dark:bg-zinc-900 dark:border-zinc-700 hover:dark:bg-cyan-500/20 shadow"
                    onClick={() => {
                      setEditMeasureIdx(idx)
                      setEditMeasureValue(entry.value)
                      setEditMeasureDate(entry.date)
                    }}
                    aria-label="Editar"
                  >
                    <Pencil size={20} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal de edição de peso */}
      {editWeightId !== null && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white text-slate-900 dark:bg-zinc-900 dark:text-white p-6 rounded-2xl shadow-xl w-80 relative">
            <button className="absolute top-3 right-3 text-gray-500 hover:text-black dark:text-gray-400 dark:hover:text-white" onClick={closeWeightEdit}>
              <X size={20} />
            </button>
            <h2 className="text-xl font-bold mb-4 text-[#06b6d4]">Editar Peso</h2>
            <input
              type="number"
              placeholder="Peso (kg)"
              value={editWeightValue}
              onChange={(e) => setEditWeightValue(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white text-slate-900 border border-zinc-300 mb-3 dark:bg-zinc-800 dark:text-white dark:border-zinc-700"
            />
            <input
              type="date"
              value={editWeightDate}
              onChange={(e) => setEditWeightDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white text-slate-900 border border-zinc-300 mb-3 dark:bg-zinc-800 dark:text-white dark:border-zinc-700"
            />
            <button
              onClick={saveEdit}
              className="bg-[#06b6d4] w-full text-black font-bold px-4 py-2 rounded-lg hover:opacity-80 transition"
            >
              Salvar Alterações
            </button>
          </div>
        </div>
      )}

      {/* Modal de edição de medida */}
      {editMeasureIdx !== null && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white text-slate-900 dark:bg-zinc-900 dark:text-white p-6 rounded-2xl shadow-xl w-80 relative">
            <button className="absolute top-3 right-3 text-gray-500 hover:text-black dark:text-gray-400 dark:hover:text-white" onClick={() => setEditMeasureIdx(null)}>
              <X size={20} />
            </button>
            <h2 className="text-xl font-bold mb-4 text-[#06b6d4]">Editar Medida</h2>
            <input
              type="number"
              placeholder="Valor (cm)"
              value={editMeasureValue}
              onChange={(e) => setEditMeasureValue(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white text-slate-900 border border-zinc-300 mb-3 dark:bg-zinc-800 dark:text-white dark:border-zinc-700"
            />
            <input
              type="date"
              value={editMeasureDate}
              onChange={(e) => setEditMeasureDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white text-slate-900 border border-zinc-300 mb-3 dark:bg-zinc-800 dark:text-white dark:border-zinc-700"
            />
            <button
              onClick={saveMeasureEdit}
              className="bg-[#06b6d4] w-full text-black font-bold px-4 py-2 rounded-lg hover:opacity-80 transition"
            >
              Salvar Alterações
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
