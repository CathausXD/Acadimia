const pad = (n: number) => String(n).padStart(2, "0")

/** Data de hoje no fuso do aparelho, no formato AAAA-MM-DD (o mesmo salvo no banco). */
export function today(): string {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** "2025-12-21" -> "21/12/25" (ou "21/12" com short). */
export function formatDate(iso: string, short = false): string {
  const [y, m, d] = (iso || "").split("-")
  if (!y || !m || !d) return iso
  return short ? `${d}/${m}` : `${d}/${m}/${y.slice(-2)}`
}

/** "2025-12-21" -> "21/12/2025". */
export function formatDateFull(iso: string): string {
  const [y, m, d] = (iso || "").split("-")
  if (!y || !m || !d) return iso
  return `${d}/${m}/${y}`
}

export const byDateDesc = (a: { date: string }, b: { date: string }) => b.date.localeCompare(a.date)
export const byDateAsc = (a: { date: string }, b: { date: string }) => a.date.localeCompare(b.date)
