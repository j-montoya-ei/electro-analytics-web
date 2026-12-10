'use client'

import { useMemo, useState } from 'react'
import { fmtHorasMin } from '@/lib/formatHoras'
import Paginacion from './tabla/Paginacion'
import TarjetaFila from './tabla/TarjetaFila'
import OrdenMovil from './tabla/OrdenMovil'
import { fmtCOP } from '@/lib/formato'

type Fila = {
  dni: string
  nombre_completo: string | null
  proceso: string
  unidad_negocio: string
  meses_con_he: number
  he_diurna_ord: number
  he_nocturna: number
  he_diurna_domfes: number
  he_nocturna_domfes: number
  horas_extra_reales: number
  total_recargos: number
  total_horas: number
  meses_supera_48h: number
  costo_he: number
  costo_recargos: number
  costo_total: number
  sin_salario: boolean
}

type ColKey =
  | 'nombre_completo'
  | 'proceso'
  | 'unidad_negocio'
  | 'he_diurna_ord'
  | 'he_nocturna'
  | 'he_diurna_domfes'
  | 'horas_extra_reales'
  | 'costo_total'
  | 'meses_supera_48h'

const TIPO: Record<ColKey, 'texto' | 'num'> = {
  nombre_completo: 'texto',
  proceso: 'texto',
  unidad_negocio: 'texto',
  he_diurna_ord: 'num',
  he_nocturna: 'num',
  he_diurna_domfes: 'num',
  horas_extra_reales: 'num',
  costo_total: 'num',
  meses_supera_48h: 'num',
}

const fmtH = (h: number) => (Number(h) > 0 ? fmtHorasMin(h) : '—')
const PAGE_SIZE = 10

const ETIQUETA_COL: Record<ColKey, string> = {
  nombre_completo: 'Colaborador',
  proceso: 'Proceso',
  unidad_negocio: 'Unidad de negocio',
  he_diurna_ord: 'HE diurna',
  he_nocturna: 'HE nocturna',
  he_diurna_domfes: 'HE dom/fes',
  horas_extra_reales: 'Total HE',
  costo_total: 'Costo total',
  meses_supera_48h: 'Meses >48h',
}

export default function HorasExtrasTable({
  data,
}: {
  data: Fila[]
  desde: string
  hasta: string
}) {
  const [sortKey, setSortKey] = useState<ColKey>('horas_extra_reales')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [pagina, setPagina] = useState(1)

  function ordenarPor(key: ColKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir(TIPO[key] === 'num' ? 'desc' : 'asc')
    }
  }

  const filas = useMemo(() => {
    const copia = [...data]
    const dir = sortDir === 'asc' ? 1 : -1
    copia.sort((a, b) => {
      if (TIPO[sortKey] === 'texto') {
        return String(a[sortKey] ?? '').localeCompare(String(b[sortKey] ?? ''), 'es') * dir
      }
      return ((a[sortKey] as number) - (b[sortKey] as number)) * dir
    })
    return copia
  }, [data, sortKey, sortDir])

  const totalPaginas = Math.max(1, Math.ceil(filas.length / PAGE_SIZE))
  const filasVisibles = filas.slice((pagina - 1) * PAGE_SIZE, pagina * PAGE_SIZE)

  // Al cambiar los datos o el orden se vuelve a la página 1
  // (ajuste durante el render, como recomienda React, en vez de un efecto)
  const claveReinicio = [data, sortKey, sortDir]
  const [claveAnterior, setClaveAnterior] = useState(claveReinicio)
  if (claveReinicio.some((v, i) => v !== claveAnterior[i])) {
    setClaveAnterior(claveReinicio)
    setPagina(1)
  }

  const flecha = (key: ColKey) =>
    key === sortKey ? (sortDir === 'asc' ? ' ▲' : ' ▼') : ''

  const thNum =
    'px-3 py-2.5 text-right text-xs font-medium uppercase tracking-wider cursor-pointer select-none hover:text-[#00369C] transition-colors'
  const thTxt =
    'px-4 py-3 text-left text-xs font-medium uppercase tracking-wider cursor-pointer select-none hover:text-[#00369C] transition-colors'

  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-gray-200/80 bg-white p-3.5 text-xs leading-relaxed text-gray-500 shadow-sm">
        <span className="font-semibold text-[#00369C]">Total HE</span>: horas extra
        reales del rango (diurna + nocturna + dominical/festiva), sin incluir recargos.
        Es la base del límite legal.{' '}
        <span className="font-semibold text-gray-700">Costo total</span>: costo en pesos
        de esas horas (valor hora × factor de ley). El costo se calcula con el tiempo
        exacto registrado en Buk; las horas se muestran redondeadas al minuto.{' '}
        <span className="font-semibold text-amber-700">sin salario</span>: colaborador sin
        salario cargado, su costo no está contado.{' '}
        <span className="font-semibold text-gray-700">Meses &gt;48h</span>: en cuántos
        meses del rango el colaborador superó el tope mensual de horas extra.{' '}
        Clic en un encabezado para ordenar.
      </div>

      <OrdenMovil
        opciones={(Object.keys(ETIQUETA_COL) as ColKey[]).map((k) => ({ valor: k, etiqueta: ETIQUETA_COL[k] }))}
        valor={sortKey}
        direccion={sortDir}
        onCambiarCampo={(k) => k && ordenarPor(k)}
        onCambiarDireccion={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
      />

      <div className="overflow-hidden rounded-xl border border-gray-200/80 bg-white shadow-sm">
        <div className="hidden overflow-x-auto md:block">
        <table className="min-w-[1040px] w-full text-sm">
          <thead className="sticky top-0 z-10 text-gray-700">
            {/* Súper-grupos */}
            <tr className="border-b border-gray-200 bg-gray-50">
              <th rowSpan={2} onClick={() => ordenarPor('nombre_completo')} className={thTxt + ' sticky left-0 z-20 bg-gray-50 align-bottom'}>
                Colaborador{flecha('nombre_completo')}
              </th>
              <th rowSpan={2} onClick={() => ordenarPor('proceso')} className={thTxt + ' sticky left-[190px] z-20 bg-gray-50 align-bottom'}>
                Proceso{flecha('proceso')}
              </th>
              <th rowSpan={2} onClick={() => ordenarPor('unidad_negocio')} className={thTxt + ' align-bottom'}>
                Unidad de negocio{flecha('unidad_negocio')}
              </th>
              <th
                colSpan={4}
                className="px-4 py-1.5 text-center text-xs font-bold uppercase tracking-wide text-[#00369C] bg-blue-100 border-l-2 border-gray-300"
              >
                Horas extra (h)
              </th>
              <th
                rowSpan={2}
                onClick={() => ordenarPor('costo_total')}
                className={thNum + ' align-bottom border-l-2 border-gray-300'}
              >
                Costo total{flecha('costo_total')}
              </th>
              <th
                rowSpan={2}
                onClick={() => ordenarPor('meses_supera_48h')}
                className={thNum + ' align-bottom border-l-2 border-gray-300'}
              >
                Meses &gt;48h{flecha('meses_supera_48h')}
              </th>
            </tr>
            {/* Columnas individuales del grupo Horas extra */}
            <tr className="border-b border-gray-200 bg-white">
              <th onClick={() => ordenarPor('he_diurna_ord')} className={thNum + ' border-l-2 border-gray-300'}>
                Diurna{flecha('he_diurna_ord')}
              </th>
              <th onClick={() => ordenarPor('he_nocturna')} className={thNum}>
                Nocturna{flecha('he_nocturna')}
              </th>
              <th onClick={() => ordenarPor('he_diurna_domfes')} className={thNum}>
                Dom/Fes{flecha('he_diurna_domfes')}
              </th>
              <th onClick={() => ordenarPor('horas_extra_reales')} className={thNum + ' bg-gray-100'}>
                Total HE{flecha('horas_extra_reales')}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filasVisibles.map((f) => (
              <tr key={f.dni} className="group border-b border-gray-100 transition-colors odd:bg-white even:bg-slate-50/35 hover:bg-blue-50/50">
                <td className="sticky left-0 z-[1] bg-inherit px-4 py-3 font-semibold text-gray-900 group-hover:bg-blue-50/50">
                  {f.nombre_completo ?? 'Sin dato'}
                </td>
                <td className="sticky left-[190px] z-[1] bg-inherit px-4 py-3 text-gray-600 group-hover:bg-blue-50/50">{f.proceso}</td>
                <td className="px-4 py-3 text-gray-600">{f.unidad_negocio}</td>
                <td className="border-l border-gray-100 px-3 py-3 text-right text-gray-900">
                  {fmtH(f.he_diurna_ord)}
                </td>
                <td className="px-3 py-3 text-right text-gray-900">{fmtH(f.he_nocturna)}</td>
                <td className="px-3 py-3 text-right text-gray-900">{fmtH(f.he_diurna_domfes)}</td>
                <td className="border-l border-gray-200 bg-blue-50/20 px-3 py-3 text-right font-bold text-[#00369C]">
                  {fmtH(f.horas_extra_reales)}
                </td>
                <td className="border-l-2 border-gray-300 px-3 py-3 text-right">
                  {f.sin_salario ? (
                    <span
                      title="Colaborador sin salario cargado: su costo no está contado."
                      className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700"
                    >
                      sin salario
                    </span>
                  ) : (
                    <span className="font-semibold text-gray-900">{fmtCOP(f.costo_total)}</span>
                  )}
                </td>
                <td className="border-l-2 border-gray-300 px-3 py-3 text-right">
                  {f.meses_supera_48h > 0 ? (
                    <span className="inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">
                      {f.meses_supera_48h}
                    </span>
                  ) : (
                    <span className="text-gray-400">—</span>
                  )}
                </td>
              </tr>
            ))}
            {filas.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-12 text-center text-sm text-gray-400">
                  Sin horas extra en el rango seleccionado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        </div>
        {/* Celular: una tarjeta por colaborador */}
        <div className="space-y-2 bg-gray-50/60 p-3 md:hidden">
          {filasVisibles.map((f) => (
            <TarjetaFila
              key={f.dni}
              titulo={f.nombre_completo ?? 'Sin dato'}
              subtitulo={`${f.proceso} · ${f.unidad_negocio}`}
              destacado={<span className="text-lg font-bold text-[#00369C]">{fmtH(f.horas_extra_reales)}</span>}
              datos={[
                { etiqueta: 'Diurna', valor: fmtH(f.he_diurna_ord) },
                { etiqueta: 'Nocturna', valor: fmtH(f.he_nocturna) },
                { etiqueta: 'Dom/Fes', valor: fmtH(f.he_diurna_domfes) },
                {
                  etiqueta: 'Meses >48h',
                  valor:
                    f.meses_supera_48h > 0 ? (
                      <span className="inline-flex rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">{f.meses_supera_48h}</span>
                    ) : (
                      '—'
                    ),
                },
                {
                  etiqueta: 'Costo total',
                  valor: f.sin_salario ? (
                    <span className="inline-flex rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">sin salario</span>
                  ) : (
                    <span className="font-semibold">{fmtCOP(f.costo_total)}</span>
                  ),
                },
              ]}
            />
          ))}
          {filas.length === 0 && (
            <p className="px-2 py-10 text-center text-sm text-gray-400">Sin horas extra en el rango seleccionado.</p>
          )}
        </div>

        <Paginacion
          pagina={pagina}
          totalPaginas={totalPaginas}
          totalRegistros={filas.length}
          tamanoPagina={PAGE_SIZE}
          unidad="colaboradores"
          onCambiar={setPagina}
        />
      </div>
    </div>
  )
}
