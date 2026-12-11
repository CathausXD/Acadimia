import React, { useMemo, useState } from "react"
import { ArrowDownRight, ArrowUpRight, Minus, Pencil, Plus, Scale, Trash2 } from "lucide-react"
import { addWeight, deleteWeight, updateWeight } from "../data"
import { byDateDesc, formatDate, formatDateFull, today } from "../lib/dates"
import { fmt, fmtSigned, parseDecimal } from "../lib/numbers"
import type { WeightEntry } from "../types"
import TrendChart from "./TrendChart"
import { ConfirmDialog, EditEntryModal } from "./Modal"
import { Button, Card, EmptyState, IconButton, inputClass, SectionTitle, Segmented, StatCard } from "./ui"
import { useToast } from "./Toast"

type Period = "10" | "30" | "all"

function validWeight(input: string): number | null {
  const n = parseDecimal(input)
  return n !== null && n > 0 && n < 500 ? n : null
}

export function Delta({ value, unit }: { value: number | null; unit: string }) {
  if (value === null) return null
  const r = Math.round(value * 10) / 10
  const Icon = r > 0 ? ArrowUpRight : r < 0 ? ArrowDownRight : Minus
  return (
    <span className="inline-flex items-center gap-0.5 text-xs font-medium tabular-nums text-zinc-500 dark:text-zinc-400">
      <Icon size={14} />
      {fmtSigned(r)} {unit}
    </span>
  )
}

export default function WeightTab({
  userId,
  weights,
  setWeights,
}: {
  userId: string
  weights: WeightEntry[]
  setWeights: React.Dispatch<React.SetStateAction<WeightEntry[]>>
}) {
  const notify = useToast()
  const [value, setValue] = useState("")
  const [date, setDate] = useState(today())
  const [saving, setSaving] = useState(false)
  const [period, setPeriod] = useState<Period>("10")
  const [showAll, setShowAll] = useState(false)
  const [editing, setEditing] = useState<WeightEntry | null>(null)
  const [deleting, setDeleting] = useState<WeightEntry | null>(null)

  const desc = useMemo(() => [...weights].sort(byDateDesc), [weights])
  const asc = useMemo(() => [...desc].reverse(), [desc])
  const latest = desc[0]
  const first = asc[0]
  const totalChange = desc.length > 1 ? latest.value - first.value : null
  const values = desc.map((w) => w.value)
  const min = values.length ? Math.min(...values) : null
  const max = values.length ? Math.max(...values) : null
  const chartData = period === "all" ? asc : asc.slice(-Number(period))
  const visible = showAll ? desc : desc.slice(0, 5)

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    const n = validWeight(value)
    if (n === null) {
      notify("Digite um peso válido, por exemplo 82,5.", "error")
      return
    }
    setSaving(true)
    try {
      const entry = await addWeight(userId, n, date || today())
      setWeights((prev) => [entry, ...prev])
      setValue("")
      setDate(today())
      notify("Peso registrado.", "success")
    } catch {
      notify("Não foi possível salvar. Tente de novo.", "error")
    } finally {
      setSaving(false)
    }
  }

  async function handleSaveEdit(newValue: string, newDate: string) {
    if (!editing) return
    const n = validWeight(newValue)
    if (n === null) {
      notify("Digite um peso válido.", "error")
      return
    }
    try {
      await updateWeight(editing.id, n, newDate)
      setWeights((prev) => prev.map((w) => (w.id === editing.id ? { ...w, value: n, date: newDate } : w)))
      setEditing(null)
      notify("Peso atualizado.", "success")
    } catch {
      notify("Não foi possível salvar a alteração.", "error")
    }
  }

  async function handleDelete() {
    if (!deleting) return
    try {
      await deleteWeight(deleting.id)
      setWeights((prev) => prev.filter((w) => w.id !== deleting.id))
      setDeleting(null)
      notify("Registro excluído.", "info")
    } catch {
      notify("Não foi possível excluir.", "error")
    }
  }

  return (
    <div className="space-y-5">
      {/* Resumo */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        <StatCard
          label="Peso atual"
          value={latest ? <>{fmt(latest.value)}<span className="ml-1 text-base font-medium text-zinc-400">kg</span></> : "—"}
          hint={latest ? `em ${formatDateFull(latest.date)}` : "sem registros"}
        />
        <StatCard
          label="Desde o início"
          value={totalChange !== null ? <>{fmtSigned(totalChange)}<span className="ml-1 text-base font-medium text-zinc-400">kg</span></> : "—"}
          hint={first && totalChange !== null ? `desde ${formatDateFull(first.date)}` : "precisa de 2 registros"}
        />
        <div className="col-span-2 sm:col-span-1">
          <StatCard
            label="Menor · Maior"
            value={min !== null && max !== null ? <>{fmt(min)} · {fmt(max)}<span className="ml-1 text-base font-medium text-zinc-400">kg</span></> : "—"}
            hint={`${desc.length} ${desc.length === 1 ? "registro" : "registros"}`}
          />
        </div>
      </div>

      {/* Novo registro */}
      <Card className="p-4 sm:p-5">
        <form onSubmit={handleAdd} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="flex-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Novo peso
            <div className="relative mt-1">
              <input
                type="text"
                inputMode="decimal"
                placeholder="Ex.: 82,5"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className={inputClass + " pr-12 text-lg font-semibold"}
              />
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-zinc-400">kg</span>
            </div>
          </label>
          <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400 sm:w-44">
            Data
            <input type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} className={inputClass + " mt-1"} />
          </label>
          <Button type="submit" loading={saving} disabled={!value} className="sm:h-[50px]">
            <Plus size={18} /> Adicionar
          </Button>
        </form>
      </Card>

      {/* Gráfico */}
      <Card className="p-4 sm:p-5">
        <SectionTitle
          icon={<Scale size={18} />}
          title="Evolução do peso"
          right={
            desc.length > 10 ? (
              <Segmented
                value={period}
                onChange={setPeriod}
                options={[
                  { value: "10", label: "10" },
                  { value: "30", label: "30" },
                  { value: "all", label: "Tudo" },
                ]}
              />
            ) : undefined
          }
        />
        {desc.length === 0 ? (
          <EmptyState icon={<Scale size={22} />} title="Nenhum peso ainda" text="Adicione seu primeiro peso acima para ver o gráfico." />
        ) : (
          <TrendChart data={chartData} unit="kg" label="Peso" />
        )}
      </Card>

      {/* Histórico */}
      {desc.length > 0 && (
        <Card className="p-2 sm:p-3">
          <div className="px-3 pb-1 pt-2 text-sm font-semibold">Histórico</div>
          <ul className="divide-y divide-zinc-100 dark:divide-white/5">
            {visible.map((entry) => {
              const idx = desc.indexOf(entry)
              const prev = desc[idx + 1]
              return (
                <li key={entry.id} className="flex items-center justify-between gap-3 rounded-2xl px-3 py-3 transition hover:bg-zinc-50 dark:hover:bg-white/[0.03]">
                  <div className="flex items-center gap-4">
                    <div className="w-14 text-center">
                      <div className="text-sm font-semibold">{formatDate(entry.date, true)}</div>
                      <div className="text-[11px] text-zinc-400">{entry.date.slice(0, 4)}</div>
                    </div>
                    <div>
                      <div className="text-xl font-bold tabular-nums">
                        {fmt(entry.value)} <span className="text-sm font-medium text-zinc-400">kg</span>
                      </div>
                      {prev && <Delta value={entry.value - prev.value} unit="kg" />}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <IconButton label="Editar" onClick={() => setEditing(entry)}>
                      <Pencil size={17} />
                    </IconButton>
                    <IconButton label="Excluir" tone="danger" onClick={() => setDeleting(entry)}>
                      <Trash2 size={17} />
                    </IconButton>
                  </div>
                </li>
              )
            })}
          </ul>
          {desc.length > 5 && (
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              className="mt-1 w-full rounded-2xl py-3 text-sm font-semibold text-cyan-600 transition hover:bg-cyan-50 dark:text-cyan-400 dark:hover:bg-cyan-500/10"
            >
              {showAll ? "Ver menos" : `Ver mais (${desc.length - 5} registros)`}
            </button>
          )}
        </Card>
      )}

      <EditEntryModal
        open={editing !== null}
        title="Editar peso"
        unit="kg"
        initialValue={editing ? String(editing.value).replace(".", ",") : ""}
        initialDate={editing?.date ?? ""}
        onSave={handleSaveEdit}
        onClose={() => setEditing(null)}
      />
      <ConfirmDialog
        open={deleting !== null}
        title="Excluir registro?"
        message={deleting ? `O peso de ${fmt(deleting.value)} kg em ${formatDateFull(deleting.date)} será apagado.` : ""}
        onConfirm={handleDelete}
        onClose={() => setDeleting(null)}
      />
    </div>
  )
}
