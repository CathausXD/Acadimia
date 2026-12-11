import React, { useEffect, useMemo, useRef, useState } from "react"
import { ChevronRight, LineChart, Pencil, Plus, Ruler, Trash2, X } from "lucide-react"
import { addMeasure, deleteMeasure, groupByPart, updateMeasure } from "../data"
import { byDateAsc, formatDate, formatDateFull, today } from "../lib/dates"
import { fmt, fmtSigned, parseDecimal } from "../lib/numbers"
import { BODY_PARTS, partLabel } from "../parts"
import type { MeasureEntry } from "../types"
import BodyFigure from "./BodyFigure"
import TrendChart from "./TrendChart"
import { ConfirmDialog, EditEntryModal } from "./Modal"
import { Delta } from "./WeightTab"
import { Button, Card, cx, EmptyState, IconButton, inputClass, SectionTitle } from "./ui"
import { useToast } from "./Toast"

/** Valor da medida como número (aceita "38,5" e "38.5"). */
const num = (v: string) => parseDecimal(v)

/** Mostra "38,5" quando dá; se o valor salvo não for número, mostra como está. */
export function showMeasure(v: string) {
  const n = num(v)
  return n === null ? v : fmt(n)
}

/** Grava sempre com ponto, como texto, igual ao formato que já existia. */
function normalize(v: string): string | null {
  const n = num(v)
  return n !== null && n > 0 && n < 400 ? String(n) : null
}

export default function MeasuresTab({
  userId,
  measures,
  setMeasures,
}: {
  userId: string
  measures: MeasureEntry[]
  setMeasures: React.Dispatch<React.SetStateAction<MeasureEntry[]>>
}) {
  const notify = useToast()
  const [selected, setSelected] = useState("")
  const [value, setValue] = useState("")
  const [date, setDate] = useState(today())
  const [saving, setSaving] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const [editing, setEditing] = useState<MeasureEntry | null>(null)
  const [deleting, setDeleting] = useState<MeasureEntry | null>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const byPart = useMemo(() => groupByPart(measures), [measures])
  const allParts = useMemo(() => {
    const extra = Object.keys(byPart).filter((p) => !(BODY_PARTS as readonly string[]).includes(p))
    return [...BODY_PARTS, ...extra]
  }, [byPart])
  const withData = useMemo(() => new Set(Object.keys(byPart)), [byPart])

  const entries = selected ? byPart[selected] ?? [] : []
  const latest = entries[0]
  const first = entries[entries.length - 1]
  const latestN = latest ? num(latest.value) : null
  const firstN = first ? num(first.value) : null
  const totalChange = entries.length > 1 && latestN !== null && firstN !== null ? latestN - firstN : null
  const chartData = useMemo(
    () =>
      [...entries]
        .sort(byDateAsc)
        .map((e) => ({ date: e.date, value: num(e.value) }))
        .filter((p): p is { date: string; value: number } => p.value !== null),
    [entries]
  )
  const visible = showAll ? entries : entries.slice(0, 5)

  function select(part: string) {
    setSelected(part)
    setShowAll(false)
    setValue("")
  }

  // No celular, leva a tela até o painel da parte escolhida.
  useEffect(() => {
    if (selected && window.innerWidth < 768) {
      panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }, [selected])

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!selected) return
    const v = normalize(value)
    if (v === null) {
      notify("Digite uma medida válida, por exemplo 38,5.", "error")
      return
    }
    setSaving(true)
    try {
      const entry = await addMeasure(userId, selected, v, date || today())
      setMeasures((prev) => [entry, ...prev])
      setValue("")
      setDate(today())
      notify(`${partLabel(selected)}: medida registrada.`, "success")
    } catch {
      notify("Não foi possível salvar. Tente de novo.", "error")
    } finally {
      setSaving(false)
    }
  }

  async function handleSaveEdit(newValue: string, newDate: string) {
    if (!editing) return
    const v = normalize(newValue)
    if (v === null) {
      notify("Digite uma medida válida.", "error")
      return
    }
    try {
      await updateMeasure(editing.id, v, newDate)
      setMeasures((prev) => prev.map((m) => (m.id === editing.id ? { ...m, value: v, date: newDate } : m)))
      setEditing(null)
      notify("Medida atualizada.", "success")
    } catch {
      notify("Não foi possível salvar a alteração.", "error")
    }
  }

  async function handleDelete() {
    if (!deleting) return
    try {
      await deleteMeasure(deleting.id)
      setMeasures((prev) => prev.filter((m) => m.id !== deleting.id))
      setDeleting(null)
      notify("Medida excluída.", "info")
    } catch {
      notify("Não foi possível excluir.", "error")
    }
  }

  return (
    <div className="space-y-5">
      <Card className="overflow-hidden">
        <div className="grid gap-2 md:grid-cols-[minmax(0,300px)_1fr]">
          {/* Boneco */}
          <div className="relative flex flex-col items-center bg-gradient-to-b from-cyan-500/[0.06] to-transparent px-4 pb-4 pt-6">
            <BodyFigure selected={selected} onSelect={select} withData={withData} className="h-[440px] w-auto max-w-full sm:h-[500px]" />
            <div className="mt-2 text-center text-sm font-semibold text-cyan-600 dark:text-cyan-400">
              {selected ? partLabel(selected) : "Toque numa parte do corpo"}
            </div>
            <div className="mt-2 flex items-center gap-4 text-[11px] text-zinc-500 dark:text-zinc-400">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-cyan-500/40 ring-1 ring-cyan-500" /> com medidas
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-cyan-400 shadow shadow-cyan-400" /> selecionada
              </span>
            </div>
          </div>

          {/* Lista de partes com a última medida */}
          <div className="border-t border-zinc-100 p-3 dark:border-white/5 md:border-l md:border-t-0 md:p-4">
            <div className="px-2 pb-2 pt-1 text-sm font-semibold">Suas medidas</div>
            <ul className="grid gap-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
              {allParts.map((part) => {
                const list = byPart[part] ?? []
                const last = list[0]
                const prev = list[1]
                const lastN = last ? num(last.value) : null
                const prevN = prev ? num(prev.value) : null
                const isSel = selected === part
                return (
                  <li key={part}>
                    <button
                      type="button"
                      onClick={() => select(part)}
                      className={cx(
                        "flex w-full items-center justify-between gap-2 rounded-2xl px-3 py-2.5 text-left transition",
                        isSel
                          ? "bg-cyan-500/10 ring-1 ring-cyan-500/50"
                          : "hover:bg-zinc-50 dark:hover:bg-white/[0.04]"
                      )}
                    >
                      <div className="min-w-0">
                        <div className={cx("truncate text-sm font-medium", isSel && "text-cyan-700 dark:text-cyan-300")}>{partLabel(part)}</div>
                        <div className="text-[11px] text-zinc-400">{last ? formatDateFull(last.date) : "sem medidas"}</div>
                      </div>
                      <div className="flex items-center gap-1 text-right">
                        {last ? (
                          <div>
                            <div className="text-sm font-bold tabular-nums">
                              {showMeasure(last.value)} <span className="text-xs font-medium text-zinc-400">cm</span>
                            </div>
                            {lastN !== null && prevN !== null && <Delta value={lastN - prevN} unit="cm" />}
                          </div>
                        ) : (
                          <Plus size={16} className="text-zinc-300 dark:text-zinc-600" />
                        )}
                        <ChevronRight size={16} className="text-zinc-300 dark:text-zinc-600" />
                      </div>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </Card>

      {/* Painel da parte escolhida */}
      <div ref={panelRef} className="scroll-mt-20">
        {!selected ? (
          <Card>
            <EmptyState
              icon={<Ruler size={22} />}
              title="Escolha uma parte do corpo"
              text="Toque no boneco ou na lista para registrar e acompanhar a medida."
            />
          </Card>
        ) : (
          <div className="space-y-5">
            <Card className="p-4 sm:p-5">
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">Medida</div>
                  <div className="text-2xl font-bold">{partLabel(selected)}</div>
                </div>
                <div className="flex items-start gap-3">
                  {latest && (
                    <div className="text-right">
                      <div className="text-2xl font-bold tabular-nums text-cyan-600 dark:text-cyan-400">
                        {showMeasure(latest.value)} <span className="text-sm font-medium text-zinc-400">cm</span>
                      </div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        {totalChange !== null ? `${fmtSigned(totalChange)} cm desde ${formatDate(first.date)}` : formatDateFull(latest.date)}
                      </div>
                    </div>
                  )}
                  <IconButton label="Fechar" onClick={() => setSelected("")}>
                    <X size={18} />
                  </IconButton>
                </div>
              </div>
              <form onSubmit={handleAdd} className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <label className="flex-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  Nova medida
                  <div className="relative mt-1">
                    <input
                      ref={inputRef}
                      type="text"
                      inputMode="decimal"
                      placeholder="Ex.: 38,5"
                      value={value}
                      onChange={(e) => setValue(e.target.value)}
                      className={inputClass + " pr-12 text-lg font-semibold"}
                    />
                    <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-zinc-400">cm</span>
                  </div>
                </label>
                <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400 sm:w-44">
                  Data
                  <input type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} className={inputClass + " mt-1"} />
                </label>
                <Button type="submit" loading={saving} disabled={!value} className="sm:h-[50px]">
                  <Plus size={18} /> Salvar
                </Button>
              </form>
            </Card>

            {chartData.length > 1 && (
              <Card className="p-4 sm:p-5">
                <SectionTitle icon={<LineChart size={18} />} title={`Evolução: ${partLabel(selected)}`} />
                <TrendChart data={chartData} unit="cm" label={partLabel(selected)} height={220} />
              </Card>
            )}

            <Card className="p-2 sm:p-3">
              <div className="px-3 pb-1 pt-2 text-sm font-semibold">Histórico</div>
              {entries.length === 0 ? (
                <EmptyState title={`Nenhuma medida de ${partLabel(selected)}`} text="Registre a primeira medida acima." />
              ) : (
                <ul className="divide-y divide-zinc-100 dark:divide-white/5">
                  {visible.map((entry) => {
                    const prev = entries[entries.indexOf(entry) + 1]
                    const a = num(entry.value)
                    const b = prev ? num(prev.value) : null
                    return (
                      <li key={entry.id} className="flex items-center justify-between gap-3 rounded-2xl px-3 py-3 transition hover:bg-zinc-50 dark:hover:bg-white/[0.03]">
                        <div className="flex items-center gap-4">
                          <div className="w-14 text-center">
                            <div className="text-sm font-semibold">{formatDate(entry.date, true)}</div>
                            <div className="text-[11px] text-zinc-400">{entry.date.slice(0, 4)}</div>
                          </div>
                          <div>
                            <div className="text-xl font-bold tabular-nums">
                              {showMeasure(entry.value)} <span className="text-sm font-medium text-zinc-400">cm</span>
                            </div>
                            {a !== null && b !== null && <Delta value={a - b} unit="cm" />}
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
              )}
              {entries.length > 5 && (
                <button
                  type="button"
                  onClick={() => setShowAll((v) => !v)}
                  className="mt-1 w-full rounded-2xl py-3 text-sm font-semibold text-cyan-600 transition hover:bg-cyan-50 dark:text-cyan-400 dark:hover:bg-cyan-500/10"
                >
                  {showAll ? "Ver menos" : `Ver mais (${entries.length - 5} registros)`}
                </button>
              )}
            </Card>
          </div>
        )}
      </div>

      <EditEntryModal
        open={editing !== null}
        title={`Editar medida${editing ? ": " + partLabel(editing.part) : ""}`}
        unit="cm"
        initialValue={editing ? editing.value.replace(".", ",") : ""}
        initialDate={editing?.date ?? ""}
        onSave={handleSaveEdit}
        onClose={() => setEditing(null)}
      />
      <ConfirmDialog
        open={deleting !== null}
        title="Excluir medida?"
        message={deleting ? `${partLabel(deleting.part)}: ${showMeasure(deleting.value)} cm em ${formatDateFull(deleting.date)} será apagada.` : ""}
        onConfirm={handleDelete}
        onClose={() => setDeleting(null)}
      />
    </div>
  )
}
