// ═══════════════════════════════════════════════════════════
// Formatos comunes de números y pesos (antes repetidos en cada componente)
// ═══════════════════════════════════════════════════════════

/** Convierte lo que llega de la base (número, texto o null) en número; lo inválido vale 0. */
export function num(v: number | string | null | undefined): number {
  const n = typeof v === 'number' ? v : v == null ? 0 : Number(v)
  return Number.isFinite(n) ? n : 0
}

/** Pesos colombianos sin decimales: 1234567 → "$1.234.567", -5000 → "-$5.000". */
export function fmtCOP(v: number): string {
  const n = Math.round(v)
  return (n < 0 ? '-$' : '$') + Math.abs(n).toLocaleString('es-CO')
}
