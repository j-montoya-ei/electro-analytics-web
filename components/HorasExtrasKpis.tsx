'use client'

import { useMemo } from 'react'
import TarjetaIndicador from './TarjetaIndicador'
import { AlertTriangle, Banknote, Clock3, Medal, Timer, Users } from 'lucide-react'
import { fmtHorasMin } from '@/lib/formatHoras'
import { fmtCOP } from '@/lib/formato'

type FilaHorasExtras = {
  dni: string
  nombre_completo: string | null
  proceso: string
  unidad_negocio: string
  horas_extra_reales: number
  meses_supera_48h: number
  costo_total: number
  sin_salario: boolean
}

const fmtHoras = fmtHorasMin

export default function HorasExtrasKpis({ data }: { data: FilaHorasExtras[] }) {
  const kpis = useMemo(() => {
    const totalColaboradores = data.length
    const totalHorasExtra = data.reduce((s, f) => s + (f.horas_extra_reales ?? 0), 0)
    const costoTotal = data.reduce((s, f) => s + (f.costo_total ?? 0), 0)
    const sinSalario = data.filter((f) => f.sin_salario).length
    const enAlerta = data.filter((f) => (f.meses_supera_48h ?? 0) > 0).length

    let top: FilaHorasExtras | null = null
    for (const f of data) {
      if (!top || f.horas_extra_reales > top.horas_extra_reales) top = f
    }

    const porProceso = new Map<string, { horas: number; costo: number }>()
    for (const f of data) {
      const p = f.proceso ?? '—'
      const prev = porProceso.get(p) ?? { horas: 0, costo: 0 }
      porProceso.set(p, {
        horas: prev.horas + (f.horas_extra_reales ?? 0),
        costo: prev.costo + (f.costo_total ?? 0),
      })
    }
    let procNombre = '—'
    let procHoras = -1
    let procCosto = 0
    for (const [p, v] of porProceso) {
      if (v.horas > procHoras) {
        procHoras = v.horas
        procCosto = v.costo
        procNombre = p
      }
    }

    return {
      totalColaboradores,
      totalHorasExtra,
      costoTotal,
      sinSalario,
      enAlerta,
      topNombre: top?.nombre_completo ?? '—',
      topHoras: top?.horas_extra_reales ?? 0,
      topCosto: top?.costo_total ?? 0,
      topSinSalario: top?.sin_salario ?? false,
      procNombre: procHoras >= 0 ? procNombre : '—',
      procHoras: procHoras >= 0 ? procHoras : 0,
      procCosto,
    }
  }, [data])


  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
      <TarjetaIndicador
        label="Colaboradores con HE"
        valor={String(kpis.totalColaboradores)}
        icon={Users}
      />
      <TarjetaIndicador
        label="Costo total HE"
        valor={fmtCOP(kpis.costoTotal)}
        sub={
          kpis.sinSalario > 0
            ? `${kpis.sinSalario} sin salario (no contados)`
            : 'Valor de ley del período'
        }
        icon={Banknote}
        tone="emerald"
      />
      <TarjetaIndicador
        label="Total horas extra"
        valor={fmtHoras(kpis.totalHorasExtra)}
        sub="Solo extras, sin recargos"
        icon={Timer}
        tone="amber"
      />
      <TarjetaIndicador
        label="En alerta (>48h/mes)"
        valor={String(kpis.enAlerta)}
        sub={kpis.enAlerta === 0 ? 'Ninguno superó el límite' : 'Superaron el límite legal'}
        icon={AlertTriangle}
        tone="red"
      />
      <TarjetaIndicador
        label="Proceso con más HE"
        valor={kpis.procNombre}
        sub={`${fmtHoras(kpis.procHoras)} · ${fmtCOP(kpis.procCosto)}`}
        icon={Clock3}
      />
      <TarjetaIndicador
        label="Top colaborador"
        valor={(kpis.topNombre ?? '—').split(' ').slice(0, 2).join(' ')}
        sub={
          kpis.topSinSalario
            ? `${fmtHoras(kpis.topHoras)} · sin salario`
            : `${fmtHoras(kpis.topHoras)} · ${fmtCOP(kpis.topCosto)}`
        }
        icon={Medal}
        tone="slate"
      />
    </div>
  )
}
