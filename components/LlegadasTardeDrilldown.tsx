'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type DetalleDia = {
  fecha: string
  momento: string 
  hora_teorica: string
  limite_gracia: string
  hora_real: string
  minutos: number            
  minutos_tolerancia: number 
}

function fmtMin(min: number): string {
  if (min < 60) return `${min} min`
  const h = Math.floor(min / 60)
  const m = min % 60
  return m === 0 ? `${h} h` : `${h} h ${m} m`
}


const hhmm = (t: string) => (t ? t.slice(0, 5) : '—')

function minutosDesdeMedianoche(t: string): number {
  const [horas, minutos] = t.slice(0, 5).split(':').map(Number)
  return horas * 60 + minutos
}

function hhmmDesdeMinutos(total: number): string {
  const minutosDelDia = ((total % 1440) + 1440) % 1440
  return `${String(Math.floor(minutosDelDia / 60)).padStart(2, '0')}:${String(
    minutosDelDia % 60
  ).padStart(2, '0')}`
}

// Si el límite de gracia supera la hora teórica + 7 min de tolerancia, hubo permiso
function detallePermiso(d: DetalleDia) {
  const tienePermiso =
    minutosDesdeMedianoche(d.limite_gracia) > minutosDesdeMedianoche(d.hora_teorica) + 7
  if (!tienePermiso) return { finPermiso: null, minutosDespuesPermiso: null }
  const finPermiso = hhmmDesdeMinutos(minutosDesdeMedianoche(d.limite_gracia) - 7)
  return {
    finPermiso,
    minutosDespuesPermiso: minutosDesdeMedianoche(d.hora_real) - minutosDesdeMedianoche(finPermiso),
  }
}

const claseMomento = (momento: string) =>
  'inline-block px-2 py-0.5 rounded text-xs font-medium ' +
  (momento === 'Mañana' ? 'bg-blue-100 text-[#00369C]' : 'bg-amber-100 text-amber-800')

export default function LlegadasTardeDrilldown({
  trabId,
  nombre,
  area,
  desde,
  hasta,
  onClose,
}: {
  trabId: string
  nombre: string
  area: string
  desde: string
  hasta: string
  onClose: () => void
}) {
  const [dias, setDias] = useState<DetalleDia[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  useEffect(() => {
    let activo = true
    ;(async () => {
      setCargando(true)
      setError(null)
      const supabase = createClient()
      const { data, error } = await supabase.rpc('fn_detalle_llegadas_tarde', {
        p_trab_id: trabId,
        desde,
        hasta,
      })
      if (!activo) return
      if (error) {
        setError(error.message)
      } else {
        setDias((data ?? []) as DetalleDia[])
      }
      setCargando(false)
    })()
    return () => {
      activo = false
    }
  }, [trabId, desde, hasta])

  const totalDias = dias.length
  const totalMin = dias.reduce((s, d) => s + d.minutos, 0)
  const peor = dias.reduce<DetalleDia | null>(
    (max, d) => (!max || d.minutos > max.minutos ? d : max),
    null
  )
  const diasManana = dias.filter((d) => d.momento === 'Mañana').length
  const diasTarde = dias.filter((d) => d.momento === 'Tarde').length

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 md:items-center md:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-3xl flex-col rounded-t-2xl bg-white shadow-xl md:max-h-[85vh] md:rounded-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Encabezado */}
        <div className="flex items-start justify-between gap-3 border-b border-gray-200 px-4 py-4 md:px-6">
          <div>
            <h3 className="text-base font-bold text-gray-900 md:text-lg">{nombre}</h3>
            <p className="text-sm text-gray-500">
              {area} · {desde} a {hasta}
            </p>
          </div>
          <button
            onClick={onClose}
            className="-mr-2 -mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-xl leading-none text-gray-400 hover:bg-gray-100 hover:text-gray-700"
            aria-label="Cerrar"
          >
            ✕
          </button>
        </div>

        {/* KPIs del colaborador */}
        <div className="grid grid-cols-2 gap-3 border-b border-gray-200 bg-gray-50 px-4 py-3 md:grid-cols-4 md:px-6 md:py-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-gray-500">Días tarde</p>
            <p className="text-xl font-bold text-gray-900">{totalDias}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-gray-500">
              Minutos desde hora oficial
            </p>
            <p className="text-xl font-bold text-[#00369C]">{fmtMin(totalMin)}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-gray-500">Peor día</p>
            <p className="text-xl font-bold text-gray-900">
              {peor ? `${peor.minutos} min` : '—'}
            </p>
            {peor && <p className="text-xs text-gray-500">{peor.fecha}</p>}
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-gray-500">
              Mañana / Tarde
            </p>
            <p className="text-xl font-bold text-gray-900">
              {diasManana} / {diasTarde}
            </p>
          </div>
        </div>

        {/* Tabla de días */}
        <div className="overflow-y-auto px-4 py-4 md:px-6">
          {cargando && (
            <p className="text-sm text-gray-500 py-8 text-center">Cargando detalle…</p>
          )}
          {error && (
            <p className="text-sm text-red-600 py-8 text-center">
              No se pudo cargar el detalle: {error}
            </p>
          )}
          {!cargando && !error && dias.length === 0 && (
            <p className="text-sm text-gray-500 py-8 text-center">
              Sin llegadas tarde registradas en el rango.
            </p>
          )}
          {!cargando && !error && dias.length > 0 && (
            <ul className="divide-y divide-gray-100 md:hidden">
              {dias.map((d, i) => {
                const { finPermiso, minutosDespuesPermiso } = detallePermiso(d)
                return (
                  <li key={`${d.fecha}-${d.momento}-${i}`} className="py-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-900">{d.fecha}</span>
                        <span className={claseMomento(d.momento)}>{d.momento}</span>
                      </div>
                      <span className="text-sm font-semibold text-gray-900">{d.minutos} min</span>
                    </div>
                    <p className="mt-1 text-xs text-gray-600">
                      Debía {hhmm(d.hora_teorica)} · Marcó <span className="font-medium text-gray-900">{hhmm(d.hora_real)}</span>
                      {' · '}
                      {d.minutos_tolerancia} min sobre tolerancia
                    </p>
                    {finPermiso && (
                      <p className="mt-1 text-xs font-medium text-emerald-700">
                        Permiso hasta {finPermiso} · {minutosDespuesPermiso} min después del permiso
                      </p>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
          {!cargando && !error && dias.length > 0 && (
            <table className="hidden min-w-full text-sm md:table">
              <thead>
                <tr className="text-left text-gray-500 border-b border-gray-200">
                  <th className="py-2 pr-4 font-semibold">Fecha</th>
                  <th className="py-2 pr-4 font-semibold">Momento</th>
                  <th className="py-2 pr-4 font-semibold">Debía marcar</th>
                  <th className="py-2 pr-4 font-semibold">Marcó</th>
                  <th className="py-2 text-right font-semibold">Minutos desde hora oficial</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {dias.map((d, i) => {
                  const { finPermiso, minutosDespuesPermiso } = detallePermiso(d)
                  return (
                  <tr key={`${d.fecha}-${d.momento}-${i}`} className="hover:bg-gray-50">
                    <td className="py-2 pr-4 text-gray-900">{d.fecha}</td>
                    <td className="py-2 pr-4">
                      <span className={claseMomento(d.momento)}>
                        {d.momento}
                      </span>
                    </td>
                    <td className="py-2 pr-4 text-gray-600">
                      <div>{hhmm(d.hora_teorica)}</div>
                      {finPermiso && (
                        <div className="mt-1 text-xs font-medium text-emerald-700">
                          Permiso hasta {finPermiso}
                        </div>
                      )}
                    </td>
                    <td className="py-2 pr-4 text-gray-900 font-medium">
                      {hhmm(d.hora_real)}
                    </td>
                    <td className="py-2 text-right font-semibold text-gray-900">
                      <div>{d.minutos} min</div>
                      <div className="mt-1 text-xs font-normal text-gray-500">
                        {d.minutos_tolerancia} min sobre tolerancia
                      </div>
                      {finPermiso && (
                        <div className="mt-1 text-xs font-normal text-gray-500">
                          {minutosDespuesPermiso} min después del permiso
                        </div>
                      )}
                    </td>
                  </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
