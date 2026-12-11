/**
 * Nomes das partes exatamente como estão salvos no Firestore.
 * Não mude estes textos: as medidas já registradas usam eles.
 */
export const BODY_PARTS = [
  "Peito",
  "Tronco",
  "Gluteo",
  "Braço esquerdo",
  "Braço direito",
  "Antebraço esquerdo",
  "Antebraço direito",
  "Coxa esquerda",
  "Coxa direita",
  "Panturrilha esquerda",
  "Panturrilha direita",
] as const

/** Só para exibir na tela. */
const LABELS: Record<string, string> = {
  Gluteo: "Glúteo",
}

export function partLabel(part: string): string {
  return LABELS[part] ?? part
}
