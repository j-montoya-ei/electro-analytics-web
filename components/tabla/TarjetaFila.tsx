// ═══════════════════════════════════════════════════════════
// Tarjeta para mostrar una fila de tabla en celular (< md).
// En pantallas angostas cada fila se lee como tarjeta en lugar de
// una tabla ancha con scroll horizontal.
// ═══════════════════════════════════════════════════════════
'use client'
import type { ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'

export type DatoTarjeta = { etiqueta: string; valor: ReactNode }

export default function TarjetaFila({
  titulo,
  subtitulo,
  destacado,
  datos,
  onClick,
}: {
  titulo: ReactNode
  subtitulo?: ReactNode
  /** Valor principal a la derecha del título (p. ej. el total por el que se ordena) */
  destacado?: ReactNode
  datos: DatoTarjeta[]
  /** Si se pasa, la tarjeta entera es un botón (p. ej. para abrir el detalle) */
  onClick?: () => void
}) {
  const contenido = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold leading-snug text-gray-900">{titulo}</p>
          {subtitulo && <p className="mt-0.5 text-xs text-gray-500">{subtitulo}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {destacado}
          {onClick && <ChevronRight className="h-4 w-4 text-gray-300" aria-hidden="true" />}
        </div>
      </div>
      {datos.length > 0 && (
        <dl className="mt-2.5 grid grid-cols-3 gap-x-3 gap-y-2 border-t border-gray-100 pt-2.5">
          {datos.map((d) => (
            <div key={d.etiqueta} className="min-w-0">
              <dt className="text-[11px] text-gray-500">{d.etiqueta}</dt>
              <dd className="text-sm text-gray-900">{d.valor}</dd>
            </div>
          ))}
        </dl>
      )}
    </>
  )

  const clases = 'block w-full rounded-xl border border-gray-200 bg-white p-3.5 text-left shadow-sm'
  return onClick ? (
    <button type="button" onClick={onClick} className={`${clases} transition-colors active:bg-blue-50/60`}>
      {contenido}
    </button>
  ) : (
    <div className={clases}>{contenido}</div>
  )
}
