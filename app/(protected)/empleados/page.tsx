import { createClient } from '@/lib/supabase/server'
import { leerTodo } from '@/lib/supabase/leerTodo'
import DataTable from '@/components/DataTable'

export default async function EmpleadosPage() {
  const supabase = await createClient()

  // leerTodo pagina de a 1000 (Supabase corta en 1000 filas sin avisar),
  // ordenando por `documento`, que identifica a cada empleado.
  const { data: empleados, error } = await leerTodo<Record<string, unknown>>(supabase, 'empleados', ['documento'])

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
