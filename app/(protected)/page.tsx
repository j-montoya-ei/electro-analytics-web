import { createClient } from '@/lib/supabase/server'
import { leerTodo } from '@/lib/supabase/leerTodo'
import KpiCard from '@/components/KpiCard'
import CaracterizacionGraficos from '@/components/CaracterizacionGraficos'
import { Users, Cake, History, Network, MapPin, BriefcaseBusiness } from 'lucide-react'

export const dynamic = 'force-dynamic'

type Fila = {
  documento: string
  nombre_completo: string
  genero: string
  edad: number | null
  rango_edad: string
  antiguedad_anios: number | null
  rango_antiguedad: string
  escolaridad: string
  estrato: string
  tipo_contrato: string
  division: string
  area: string
  sede: string
}

type Conteo = { label: string; value: number }

const SIN_DATO = 'Sin dato'

const ORDEN_EDAD = ['≤25', '26-35', '36-45', '46-55', '≥56']
const ORDEN_ANTIG = ['<1 año', '1-3 años', '3-5 años', '5-10 años', '>10 años']
const ORDEN_ESTRATO = [
  'Estrato 1', 'Estrato 2', 'Estrato 3', 'Estrato 4', 'Estrato 5', 'Estrato 6',
]

function contarPor(rows: Fila[], key: keyof Fila, orden?: string[]): Conteo[] {
  const m = new Map<string, number>()
  for (const r of rows) {
    const raw = r[key]
    const v = raw == null || raw === '' ? SIN_DATO : String(raw)
    m.set(v, (m.get(v) ?? 0) + 1)
  }
  const arr = [...m.entries()].map(([label, value]) => ({ label, value }))
  arr.sort((a, b) => {
    if (a.label === SIN_DATO) return 1
    if (b.label === SIN_DATO) return -1
    if (orden) {
      const ia = orden.indexOf(a.label)
      const ib = orden.indexOf(b.label)
      if (ia === -1 && ib === -1) return b.value - a.value
      if (ia === -1) return 1
      if (ib === -1) return -1
      return ia - ib
    }
    return b.value - a.value
  })
  return arr
}

export default async function HomePage() {
  const supabase = await createClient()

  // leerTodo pagina de a 1000 (Supabase corta en 1000 filas sin avisar).
  // Se ordena por todas las columnas usadas para que la paginación sea estable.
  const COLUMNAS: (keyof Fila)[] = [
    'documento', 'nombre_completo', 'genero', 'edad', 'rango_edad', 'antiguedad_anios', 'rango_antiguedad',
    'escolaridad', 'estrato', 'tipo_contrato', 'division', 'area', 'sede',
  ]
  const carac = await leerTodo<Fila>(supabase, 'vw_caracterizacion', COLUMNAS, COLUMNAS.join(', '))

  if (carac.error) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-sm font-medium text-red-800">
            No se pudo cargar la caracterización del personal
          </p>
          <p className="text-sm text-red-600 mt-1">{carac.error.message}</p>
        </div>
      </div>
    )
  }

  const filas = (carac.data ?? []) as Fila[]
  const total = filas.length

  const mujeres = filas.filter((f) => /fem/i.test(f.genero)).length
  const hombres = filas.filter((f) => /masc/i.test(f.genero)).length
  const indefinidos = filas.filter((f) => /indefinido/i.test(f.tipo_contrato)).length
  const pctG = (n: number) => (total > 0 ? Math.round((n / total) * 100) : 0)

  const edades = filas
    .map((f) => f.edad)
    .filter((n): n is number => typeof n === 'number')
  const antigs = filas
    .map((f) => f.antiguedad_anios)
    .filter((n): n is number => typeof n === 'number')
  const edadProm = edades.length
    ? Math.round(edades.reduce((a, b) => a + b, 0) / edades.length)
    : 0
  const antigProm = antigs.length
    ? antigs.reduce((a, b) => a + b, 0) / antigs.length
    : 0

  const porGenero = contarPor(filas, 'genero')
  const porEdad = contarPor(filas, 'rango_edad', ORDEN_EDAD)
  const porAntig = contarPor(filas, 'rango_antiguedad', ORDEN_ANTIG)
  const porEscolaridad = contarPor(filas, 'escolaridad')
  const porEstrato = contarPor(filas, 'estrato', ORDEN_ESTRATO)
  const porContrato = contarPor(filas, 'tipo_contrato')
  const porUnidad = contarPor(filas, 'division')
  const porProceso = contarPor(filas, 'area')
  const porSede = contarPor(filas, 'sede')

  const sinEscolaridad =
    porEscolaridad.find((d) => d.label === SIN_DATO)?.value ?? 0
  const rangoEdadPrincipal = porEdad[0]
  const contratoPrincipal = porContrato[0]
  const sedePrincipal = porSede[0]

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">
          Caracterización del personal
        </h2>
        <p className="text-sm text-gray-600 mt-1">
          {total} colaboradores activos · Electroingeniería S.A.S.
        </p>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-gray-500">
          Consulta el perfil demográfico, contractual y organizacional de la planta activa.
          Los gráficos muestran la distribución de cada dimensión para facilitar la lectura y la toma de decisiones.
        </p>
      </div>

      <section className="rounded-xl border border-blue-100 bg-blue-50/60 p-5 shadow-sm">
        <h3 className="text-sm font-bold text-[#092d6b]">Resumen ejecutivo</h3>
        <div className="mt-3 grid gap-3 text-sm text-slate-700 md:grid-cols-3">
          <p>
            <span className="font-semibold text-slate-900">Perfil de edad:</span>{' '}
            {rangoEdadPrincipal ? `${rangoEdadPrincipal.label} concentra ${rangoEdadPrincipal.value} colaboradores.` : 'Sin datos disponibles.'}
          </p>
          <p>
            <span className="font-semibold text-slate-900">Contratación:</span>{' '}
            {contratoPrincipal ? `${contratoPrincipal.label} es la modalidad más frecuente (${pctG(contratoPrincipal.value)}%).` : 'Sin datos disponibles.'}
          </p>
          <p>
            <span className="font-semibold text-slate-900">Mayor concentración:</span>{' '}
            {sedePrincipal ? `${sedePrincipal.value} colaboradores están en ${sedePrincipal.label}.` : 'Sin datos disponibles.'}
          </p>
        </div>
      </section>

      {/* KPIs: planta + operativos (procesos, sedes) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        <KpiCard label="Total activos" value={total} tone="blue" icon={<Users className="w-5 h-5" />} />
        <KpiCard label="Mujeres" value={`${mujeres} · ${pctG(mujeres)}%`} tone="yellow" icon={<Users className="w-5 h-5" />} />
        <KpiCard label="Hombres" value={`${hombres} · ${pctG(hombres)}%`} tone="gray" icon={<Users className="w-5 h-5" />} />
        <KpiCard label="Edad promedio" value={`${edadProm} años`} tone="green" icon={<Cake className="w-5 h-5" />} />
        <KpiCard label="Antigüedad promedio" value={`${antigProm.toFixed(1)} años`} tone="blue" icon={<History className="w-5 h-5" />} />
        <KpiCard label="Procesos" value={porProceso.length} tone="blue" icon={<Network className="w-5 h-5" />} />
        <KpiCard label="Sedes" value={porSede.length} tone="red" icon={<MapPin className="w-5 h-5" />} />
        <KpiCard
          label="Contratos indefinidos"
          value={`${indefinidos} · ${pctG(indefinidos)}%`}
          tone="green"
          icon={<BriefcaseBusiness className="w-5 h-5" />}
        />
      </div>

      {/* Gráficos de caracterización (cliente) */}
      <CaracterizacionGraficos
        total={total}
        genero={porGenero}
        edad={porEdad}
        antiguedad={porAntig}
        estrato={porEstrato}
        contrato={porContrato}
        escolaridad={porEscolaridad}
        unidad={porUnidad}
        proceso={porProceso}
        sede={porSede}
        sinEscolaridad={sinEscolaridad}
      />

    </div>
  )
}
