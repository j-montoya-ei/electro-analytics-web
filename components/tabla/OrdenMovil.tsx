// ═══════════════════════════════════════════════════════════
// Selector de orden para celular: en tarjetas no hay encabezados
// que tocar, así que el orden se elige aquí.
// ═══════════════════════════════════════════════════════════
'use client'
import { useId } from 'react'
import { ArrowDown, ArrowUp } from 'lucide-react'

export default function OrdenMovil<K extends string>({
  opciones,
  valor,
  direccion,
  onCambiarCampo,
  onCambiarDireccion,
}: {
  opciones: { valor: K; etiqueta: string }[]
  valor: K | null
  direccion: 'asc' | 'desc'
  onCambiarCampo: (valor: K | null) => void
  onCambiarDireccion: () => void
}) {
  const id = useId()
  return (
    <div className="flex items-center gap-2 md:hidden">
      <label className="text-xs text-gray-500" htmlFor={id}>
        Ordenar por
      </label>
      <select
        id={id}
        value={valor ?? ''}
        onChange={(e) => onCambiarCampo((e.target.value || null) as K | null)}
        className="h-9 min-w-0 flex-1 rounded-lg border border-gray-300 bg-white pl-2 pr-7 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#00369C]"
      >
        {opciones.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.etiqueta}
          </option>
        ))}
      </select>
      <button
        type="button"
        onClick={onCambiarDireccion}
        disabled={!valor}
        aria-label={direccion === 'asc' ? 'Orden ascendente, cambiar a descendente' : 'Orden descendente, cambiar a ascendente'}
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-600 disabled:opacity-40"
      >
        {direccion === 'asc' ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />}
      </button>
    </div>
  )
}
