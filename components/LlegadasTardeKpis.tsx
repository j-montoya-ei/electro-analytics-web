'use client'

import { useMemo } from 'react'
import TarjetaIndicador from './TarjetaIndicador'
import { Clock3, Medal, Timer, Users } from 'lucide-react'

type Fila = {
  trab_id: string
  nombre_completo: string 
  area: string
  tardanzas_oficiales: number
  minutos_oficiales: number
  dias_despues_teorica: number
  minutos_teoricos: number
  tardanzas_tarde: number
  minutos_tarde_oficiales: number
  dias_despues_tarde: number
  minutos_tarde_teoricos: number
  total_dias: number
  total_minutos: number
}

function fmtMin(min: number): string {
  if (min < 60) return `${min} min`
  const h = Math.floor(min / 60)
  const m = min % 60
  return m === 0 ? `${h} h` : `${h} h ${m} m`
}

export default function LlegadasTardeKpis({ data }: { data: Fila[] }) {
  const kpis = useMemo(() => {
    const totalColaboradores = data.length
    const totalMinutos = data.reduce(
      (s, f) =>
        s +
        (f.minutos_teoricos ?? 0) +
        (f.minutos_tarde_teoricos ?? 0),
      0
    )
    const totalDias = data.reduce(
      (s, f) =>
        s +
        (f.dias_despues_teorica ?? 0) +
        (f.dias_despues_tarde ?? 0),
      0
    )
    const diasManana = data.reduce(
      (s, f) => s + (f.dias_despues_teorica ?? 0),
      0
    )
    const diasTarde = data.reduce(
      (s, f) => s + (f.dias_despues_tarde ?? 0),
      0
    )
    const pctManana = totalDias > 0 ? Math.round((diasManana / totalDias) * 100) : 0
    const pctTarde = totalDias > 0 ? Math.round((diasTarde / totalDias) * 100) : 0
    const mayorIncidencia =
      diasManana === diasTarde
        ? 'Empate'
        : diasManana > diasTarde
          ? 'Entrada jornada'
          : 'Regreso almuerzo'

    let top: Fila | null = null
    for (const f of data) {
      const minutosDelTop =
        (f.minutos_teoricos ?? 0) +
        (f.minutos_tarde_teoricos ?? 0)
      if (
        !top ||
        minutosDelTop >
          ((top.minutos_teoricos ?? 0) +
            (top.minutos_tarde_teoricos ?? 0))
      ) {
        top = f
      }
    }

    const totalTopMinutos =
      (top?.minutos_teoricos ?? 0) +
      (top?.minutos_tarde_teoricos ?? 0)

    return {
      totalColaboradores,
      totalMinutos,
      totalDias,
      diasManana,
      diasTarde,
      pctManana,
      pctTarde,
      mayorIncidencia,
      topNombre: top?.nombre_completo ?? '—',
      topMinutos: totalTopMinutos,
    }
  }, [data])


  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
      <TarjetaIndicador
        label="Colaboradores con tardanzas"
        valor={String(kpis.totalColaboradores)}
        icon={Users}
      />
      <TarjetaIndicador
        label="Minutos acumulados"
        valor={fmtMin(kpis.totalMinutos)}
        sub="Tol + hora reglamentaria · Mañana + tarde"
        icon={Timer}
        tone="amber"
      />
      <TarjetaIndicador label="Días acumulados" valor={String(kpis.totalDias)} sub="Tol + hora reglamentaria · Mañana + tarde" icon={Clock3} />
      <TarjetaIndicador
        label="Mayor incidencia"
        valor={kpis.mayorIncidencia}
        sub={`Mañana ${kpis.diasManana} · ${kpis.pctManana}% | Tarde ${kpis.diasTarde} · ${kpis.pctTarde}%`}
        icon={Clock3}
        tone="amber"
      />
      <TarjetaIndicador
        label="Top colaborador"
        valor={kpis.topNombre.split(' ').slice(0, 2).join(' ')}
        sub={`${fmtMin(kpis.topMinutos)} superó tolerancia`}
        icon={Medal}
        tone="slate"
      />
    </div>
  )
}
