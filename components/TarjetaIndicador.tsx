import type { LucideIcon } from 'lucide-react'

type Tono = 'blue' | 'amber' | 'red' | 'slate' | 'emerald'

const TONOS: Record<Tono, string> = {
  blue: 'bg-blue-50 text-[#00369C]',
  amber: 'bg-amber-50 text-amber-600',
  red: 'bg-red-50 text-red-600',
  slate: 'bg-slate-100 text-slate-600',
  emerald: 'bg-emerald-50 text-emerald-600',
}

export default function TarjetaIndicador({
  label,
  valor,
  sub,
  icon: Icon,
  tone = 'blue',
}: {
  label: string
  valor: string
  sub?: string
  icon: LucideIcon
  tone?: Tono
}) {
  return (
    <div className="group rounded-xl border border-gray-200/80 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-gray-500">{label}</p>
        <div className={`rounded-lg p-2 ${TONOS[tone]}`}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <p className="mt-3 truncate text-2xl font-bold tracking-tight text-gray-900">{valor}</p>
      {sub && <p className="mt-1 truncate text-xs text-gray-500">{sub}</p>}
    </div>
  )
}
