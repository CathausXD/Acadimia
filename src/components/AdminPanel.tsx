import React, { useEffect, useMemo, useState } from "react"
import { ArrowLeft, RefreshCw, Ruler, Scale, Search, ShieldCheck, Users } from "lucide-react"
import { fetchAllMeasures, fetchAllUsers, fetchAllWeights, groupByPart } from "../data"
import { byDateAsc, formatDateFull } from "../lib/dates"
import { fmt } from "../lib/numbers"
import { BODY_PARTS, partLabel } from "../parts"
import type { MeasureEntry, UserProfile, WeightEntry } from "../types"
import { Avatar } from "./Header"
import TrendChart from "./TrendChart"
import { showMeasure } from "./MeasuresTab"
import { Button, Card, EmptyState, inputClass, SectionTitle, Spinner, StatCard } from "./ui"

type Row = {
  uid: string
  profile?: UserProfile
  weights: WeightEntry[]
  measures: MeasureEntry[]
  lastActivity: string
}

function displayName(row: Row) {
  return row.profile?.displayName || row.profile?.email || `Usuário ${row.uid.slice(0, 6)}`
}

/** Painel só de leitura: vê todos os usuários e os registros deles. */
export default function AdminPanel({ currentUid }: { currentUid: string }) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [rows, setRows] = useState<Row[]>([])
  const [search, setSearch] = useState("")
  const [selected, setSelected] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    setError("")
    try {
      const [users, weights, measures] = await Promise.all([fetchAllUsers(), fetchAllWeights(), fetchAllMeasures()])
      const map = new Map<string, Row>()
      const get = (uid: string) => {
        if (!map.has(uid)) map.set(uid, { uid, weights: [], measures: [], lastActivity: "" })
        return map.get(uid)!
      }
      users.forEach((u) => (get(u.uid).profile = u))
      weights.forEach((w) => w.userId && get(w.userId).weights.push(w))
      measures.forEach((m) => m.userId && get(m.userId).measures.push(m))
      for (const r of map.values()) {
        r.lastActivity = [r.weights[0]?.date, r.measures[0]?.date].filter(Boolean).sort().pop() || ""
      }
      setRows([...map.values()].sort((a, b) => b.lastActivity.localeCompare(a.lastActivity)))
    } catch {
      setError("Não foi possível carregar os dados de todos os usuários. Confira se as regras do Firestore foram publicadas.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return rows
    return rows.filter((r) => displayName(r).toLowerCase().includes(q) || r.profile?.email?.toLowerCase().includes(q))
  }, [rows, search])

  const totals = useMemo(
    () => ({
      users: rows.length,
      weights: rows.reduce((s, r) => s + r.weights.length, 0),
      measures: rows.reduce((s, r) => s + r.measures.length, 0),
    }),
    [rows]
  )

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner className="h-8 w-8" />
      </div>
    )
  }

  if (error) {
    return (
      <Card>
        <EmptyState icon={<ShieldCheck size={22} />} title="Painel indisponível" text={error} />
        <div className="flex justify-center pb-8">
          <Button variant="secondary" onClick={load}>
            <RefreshCw size={16} /> Tentar de novo
          </Button>
        </div>
      </Card>
    )
  }

  const current = selected ? rows.find((r) => r.uid === selected) : null
  if (current) return <UserDetail row={current} isMe={current.uid === currentUid} onBack={() => setSelected(null)} />

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <StatCard label="Usuários" value={totals.users} />
        <StatCard label="Pesos" value={totals.weights} />
        <StatCard label="Medidas" value={totals.measures} />
      </div>

      <Card className="p-2 sm:p-3">
        <div className="flex flex-col gap-3 p-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Users size={18} className="text-cyan-500" /> Usuários
          </div>
          <div className="relative sm:w-64">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nome ou e-mail"
              className={inputClass + " py-2 pl-9 text-sm"}
            />
          </div>
        </div>
        {filtered.length === 0 ? (
          <EmptyState title="Nenhum usuário encontrado" />
        ) : (
          <ul className="divide-y divide-zinc-100 dark:divide-white/5">
            {filtered.map((r) => (
              <li key={r.uid}>
                <button
                  type="button"
                  onClick={() => setSelected(r.uid)}
                  className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left transition hover:bg-zinc-50 dark:hover:bg-white/[0.03]"
                >
                  <Avatar name={displayName(r)} photo={r.profile?.photoURL} size={38} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 truncate text-sm font-semibold">
                      {displayName(r)}
                      {r.profile?.role === "admin" && (
                        <span className="rounded-full bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold text-cyan-600 dark:text-cyan-400">Admin</span>
                      )}
                      {r.uid === currentUid && <span className="text-[11px] font-normal text-zinc-400">(você)</span>}
                    </div>
                    <div className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                      {r.profile?.email && r.profile.email !== displayName(r) ? r.profile.email + " · " : ""}
                      {r.lastActivity ? `último registro em ${formatDateFull(r.lastActivity)}` : "sem registros"}
                    </div>
                  </div>
                  <div className="hidden gap-4 text-right text-xs text-zinc-500 sm:flex dark:text-zinc-400">
                    <span className="flex items-center gap-1"><Scale size={14} /> {r.weights.length}</span>
                    <span className="flex items-center gap-1"><Ruler size={14} /> {r.measures.length}</span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}

function UserDetail({ row, isMe, onBack }: { row: Row; isMe: boolean; onBack: () => void }) {
  const chart = useMemo(() => [...row.weights].sort(byDateAsc), [row.weights])
  const byPart = useMemo(() => groupByPart(row.measures), [row.measures])
  const parts = [...BODY_PARTS, ...Object.keys(byPart).filter((p) => !(BODY_PARTS as readonly string[]).includes(p))]
  const last = row.weights[0]

  return (
    <div className="space-y-5">
      <Button variant="ghost" onClick={onBack} className="px-3">
        <ArrowLeft size={18} /> Voltar para usuários
      </Button>

      <Card className="flex items-center gap-4 p-5">
        <Avatar name={displayName(row)} photo={row.profile?.photoURL} size={56} />
        <div className="min-w-0">
          <div className="truncate text-xl font-bold">
            {displayName(row)} {isMe && <span className="text-sm font-normal text-zinc-400">(você)</span>}
          </div>
          <div className="truncate text-sm text-zinc-500 dark:text-zinc-400">{row.profile?.email || "Ainda não entrou depois da atualização"}</div>
        </div>
      </Card>

      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <StatCard label="Peso atual" value={last ? `${fmt(last.value)} kg` : "—"} hint={last ? formatDateFull(last.date) : undefined} />
        <StatCard label="Pesos" value={row.weights.length} />
        <StatCard label="Medidas" value={row.measures.length} />
      </div>

      <Card className="p-4 sm:p-5">
        <SectionTitle icon={<Scale size={18} />} title="Evolução do peso" />
        {chart.length === 0 ? <EmptyState title="Sem registros de peso" /> : <TrendChart data={chart} unit="kg" label="Peso" />}
      </Card>

      <Card className="p-2 sm:p-3">
        <div className="px-3 pb-1 pt-2 text-sm font-semibold">Últimas medidas</div>
        <ul className="grid gap-1 sm:grid-cols-2">
          {parts.map((p) => {
            const list = byPart[p] ?? []
            return (
              <li key={p} className="flex items-center justify-between rounded-2xl px-3 py-2.5">
                <div>
                  <div className="text-sm font-medium">{partLabel(p)}</div>
                  <div className="text-[11px] text-zinc-400">
                    {list[0] ? `${formatDateFull(list[0].date)} · ${list.length} ${list.length === 1 ? "registro" : "registros"}` : "sem medidas"}
                  </div>
                </div>
                <div className="text-sm font-bold tabular-nums">
                  {list[0] ? <>{showMeasure(list[0].value)} <span className="text-xs font-medium text-zinc-400">cm</span></> : "—"}
                </div>
              </li>
            )
          })}
        </ul>
      </Card>
    </div>
  )
}
