import { createClient } from '@/lib/supabase/server'
import DataTable from '@/components/DataTable'

export default async function EmpleadosPage() {
  const supabase = await createClient()

  // Supabase devuelve como máximo 1000 filas por consulta y corta sin avisar.
  // Se pide el conteo exacto para mostrar un aviso si la lista queda incompleta.
  // (Para paginar con leerTodo hace falta saber qué columna identifica a cada empleado.)
  const { data: empleados, error, count } = await supabase
    .from('empleados')
    .select('*', { count: 'exact' })
    .limit(1000)
  const incompleto = count != null && empleados != null && count > empleados.length

  if (error) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-sm font-medium text-red-800">
            No se pudo cargar la lista de empleados
          </p>
          <p className="text-sm text-red-600 mt-1">{error.message}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Empleados</h2>
        <p className="text-sm text-gray-600 mt-1">
          {empleados?.length ?? 0} registros · Electroingeniería S.A.S.
        </p>
        <p className="mt-2 text-sm leading-6 text-gray-500">
          Consulta y busca la información individual de los colaboradores activos.
        </p>
      </div>

      {incompleto && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Se muestran {empleados?.length} de {count} empleados: la consulta llegó al máximo de filas de Supabase.
        </div>
      )}

      <DataTable
        data={empleados ?? []}
        searchPlaceholder="Buscar por nombre, cargo, área..."
        pageSize={10}
        emptyMessage={
          <>
            No hay empleados para mostrar. Verifica que la tabla{' '}
            <code className="bg-gray-100 px-1 rounded">empleados</code> tenga
            datos y que las políticas RLS permitan la lectura al usuario
            autenticado.
          </>
        }
      />
    </div>
  )
}
