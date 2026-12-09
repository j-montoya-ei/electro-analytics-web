// ═══════════════════════════════════════════════════════════
// Paginación compacta común a todas las tablas.
// Muestra "Anterior · Página X de Y · Siguiente" en lugar de un
// botón por página, para que no se desborde en celular.
// ═══════════════════════════════════════════════════════════
'use client'
import { ChevronLeft, ChevronRight } from 'lucide-react'

const boton =
  'flex h-9 items-center gap-1 rounded-md border border-gray-200 bg-white px-3 text-xs font-medium text-gray-600 transition hover:border-[#00369C] hover:text-[#00369C] disabled:cursor-not-allowed disabled:opacity-40'

export default function Paginacion({
  pagina,
  totalPaginas,
  totalRegistros,
  tamanoPagina,
  unidad = 'registros',
  onCambiar,
}: {
  pagina: number
  totalPaginas: number
  totalRegistros: number
  tamanoPagina: number
  unidad?: string
  onCambiar: (pagina: number) => void
}) {
  if (totalRegistros === 0) return null
  const inicio = (pagina - 1) * tamanoPagina + 1
  const fin = Math.min(pagina * tamanoPagina, totalRegistros)

  return (
    <div className="flex flex-col gap-2 border-t border-gray-200 bg-gray-50/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-gray-500">
        {inicio}–{fin} de {totalRegistros} {unidad}
      </p>
      {totalPaginas > 1 && (
        <div className="flex items-center justify-between gap-2 sm:justify-end">
          <button type="button" onClick={() => onCambiar(pagina - 1)} disabled={pagina <= 1} className={boton}>
            <ChevronLeft className="h-4 w-4" /> Anterior
          </button>
          <span className="text-xs font-medium text-gray-600" aria-live="polite">
            Página {pagina} de {totalPaginas}
          </span>
          <button type="button" onClick={() => onCambiar(pagina + 1)} disabled={pagina >= totalPaginas} className={boton}>
            Siguiente <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  )
}
