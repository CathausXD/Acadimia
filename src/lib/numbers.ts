/** Aceita "82,5" ou "82.5". Devolve null se não for um número. */
export function parseDecimal(input: string | number | null | undefined): number | null {
  if (input === null || input === undefined) return null
  const n = typeof input === "number" ? input : parseFloat(String(input).replace(",", ".").trim())
  return Number.isFinite(n) ? n : null
}

/** 82.5 -> "82,5" */
export function fmt(n: number, digits = 1): string {
  return n.toLocaleString("pt-BR", { maximumFractionDigits: digits, minimumFractionDigits: 0 })
}

/** +1,2 / −0,8 */
export function fmtSigned(n: number, digits = 1): string {
  const rounded = Math.round(n * 10 ** digits) / 10 ** digits
  if (rounded === 0) return "0"
  return `${rounded > 0 ? "+" : "−"}${fmt(Math.abs(rounded), digits)}`
}
