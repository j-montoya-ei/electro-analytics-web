// ═══════════════════════════════════════════════════════════
// Tabla de ranking de Marcas fallidas (client component)
// Paginación ( por página, patrón de LlegadasTardeTable) +
// filas clicables → abren el drilldown del colaborador.
//
// Ubicación: components/MarcasFallidasTable.tsx
// ═══════════════════════════════════════════════════════════

'use client'

import { useState } from 'react'
import MarcasFallidasDrilldown from './MarcasFallidasDrilldown'
import Paginacion from './tabla/Paginacion'
import TarjetaFila from './tabla/TarjetaFila'

type FilaColab = {
  rut: string
  nombre: string
  total_fallas: number
  fallas_entrada: number
  fallas_salida: number
}

const PAGE_SIZE = 10

export default function MarcasFallidasTable({
  data,
  desde,
  hasta,
}: {
  data: FilaColab[]
  desde: string
  hasta: string
}) {
  const [sel, setSel] = useState<{ rut: string; nombre: string } | null>(null)
  const [pagina, setPagina] = useState(1)

  const totalPaginas = Math.max(1, Math.ceil(data.length / PAGE_SIZE))
  const paginaActual = Math.min(pagina, totalPaginas)
  const inicio = (paginaActual - 1) * PAGE_SIZE
  const visibles = data.slice(inicio, inicio + PAGE_SIZE)

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200/80 bg-white shadow-sm">
      <div className="border-b border-gray-200 px-5 py-3">
        <h3 className="text-sm font-semibold text-gray-800">
          Ranking de colaboradores por inconsistencias
        </h3>
        <p className="mt-0.5 text-xs text-gray-400">
          Toca un colaborador para ver el detalle de sus intentos fallidos.
        </p>
      </div>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="px-5 py-3 text-left font-semibold">#</th>
              <th className="px-5 py-3 text-left font-semibold">Colaborador</th>
              <th className="px-5 py-3 text-left font-semibold">Documento</th>
              <th className="px-3 py-3 text-right font-semibold">Entrada</th>
              <th className="px-3 py-3 text-right font-semibold">Salida</th>
              <th className="px-5 py-3 text-right font-semibold">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {visibles.map((c, i) => (
              <tr
                key={c.rut}
                onClick={() => setSel({ rut: c.rut, nombre: c.nombre })}
                className="cursor-pointer hover:bg-blue-50/40"
              >
                <td className="px-5 py-3 text-gray-400">{inicio + i + 1}</td>
                <td className="px-5 py-3 font-medium text-gray-900">{c.nombre}</td>
                <td className="px-5 py-3 text-gray-500">{c.rut}</td>
                <td className="px-3 py-3 text-right text-gray-600">{c.fallas_entrada}</td>
                <td className="px-3 py-3 text-right text-gray-600">{c.fallas_salida}</td>
                <td className="px-5 py-3 text-right font-bold text-[#00369C]">{c.total_fallas}</td>
              </tr>
            ))}
            {data.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-12 text-center text-sm text-gray-400">
                  No se registran marcas fallidas en el rango seleccionado. Usa &ldquo;Cargar
                  marcas fallidas&rdquo; para subir el reporte de Buk.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Celular: una tarjeta por colaborador */}
      <div className="space-y-2 bg-gray-50/60 p-3 md:hidden">
        {visibles.map((c, i) => (
          <TarjetaFila
            key={c.rut}
            titulo={`${inicio + i + 1}. ${c.nombre}`}
            subtitulo={c.rut}
            onClick={() => setSel({ rut: c.rut, nombre: c.nombre })}
            destacado={<span className="text-lg font-bold text-[#00369C]">{c.total_fallas}</span>}
            datos={[
              { etiqueta: 'Entrada', valor: c.fallas_entrada },
              { etiqueta: 'Salida', valor: c.fallas_salida },
            ]}
          />
        ))}
        {data.length === 0 && (
          <p className="px-2 py-10 text-center text-sm text-gray-400">
            No se registran marcas fallidas en el rango seleccionado. Usa &ldquo;Cargar marcas fallidas&rdquo; para
            subir el reporte de Buk.
          </p>
        )}
      </div>

      <Paginacion
        pagina={paginaActual}
        totalPaginas={totalPaginas}
        totalRegistros={data.length}
        tamanoPagina={PAGE_SIZE}
        unidad="colaboradores"
        onCambiar={setPagina}
      />

      {sel && (
        <MarcasFallidasDrilldown
          rut={sel.rut}
          nombre={sel.nombre}
          desde={desde}
          hasta={hasta}
          onClose={() => setSel(null)}
        />
      )}
    </div>
  )
}
