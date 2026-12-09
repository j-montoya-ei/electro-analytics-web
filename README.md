# electro-analytics-web

Dashboard web de Gestión Humana de Electroingeniería S.A.S. Next.js (App Router) + Supabase, desplegado en Vercel.

## Módulos

| Ruta | Módulo |
| --- | --- |
| `/` | Caracterización del personal (`/caracterizacion` redirige aquí) |
| `/empleados` | Lista de empleados |
| `/inasistencias` | Inasistencias por rango de fechas |
| `/llegadas-tarde` | Ranking de llegadas tarde, detalle por día y exportación a Excel |
| `/horas-extras` | Horas extra y su costo |
| `/marcas-fallidas` | Intentos de marcación fallidos |
| `/incapacidades` | Incapacidades |
| `/recaudo` | Recaudo de incapacidades ante EPS/ARL y conciliación con el banco |

La lista del menú y los títulos del encabezado salen de `lib/navegacion.ts`.

## Requisitos

- Node.js 20.9 o superior (lo exige Next 16).
- Un proyecto de Supabase con las vistas `vw_*` y las funciones `fn_*` que usa la app.

## Variables de entorno

Crea `.env.local` en la raíz (está en `.gitignore`, nunca se sube):

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<proyecto>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<clave anon / publishable>
SUPABASE_SERVICE_ROLE_KEY=<clave service_role>   # solo servidor
```

- Sin las dos primeras, la app responde 503 a todo (falla cerrada).
- `SUPABASE_SERVICE_ROLE_KEY` solo se usa en el servidor para el cambio de contraseña (`app/cambiar-password/actions.ts`). No lleva el prefijo `NEXT_PUBLIC_` para que nunca llegue al navegador.
- En Vercel se configuran las mismas tres en Project Settings → Environment Variables.

## Correr la app

```bash
npm install
npm run dev     # desarrollo en http://localhost:3000
npm run build   # compilación de producción
npm start       # sirve la compilación
```

## Cómo está organizada

- `app/(protected)/` contiene las páginas que exigen sesión. El proxy de Next (antes `middleware`) redirige a `/login` a quien no tenga sesión y a `/cambiar-password` a quien tenga `app_metadata.must_change_password = true`.
- `app/api/*/cargar` reciben los Excel exportados de Buk (permisos, incapacidades, marcas fallidas) y los cargan con funciones RPC de Supabase. Las reglas de negocio de la carga viven en esas funciones SQL.
- `components/tabla/` tiene la paginación, las tarjetas para celular y el selector de orden que comparten todas las tablas.
- `lib/supabase/` tiene los clientes de Supabase (servidor, navegador y admin) y `leerTodo`.

## Reglas importantes

- **Supabase devuelve como máximo 1000 filas por consulta y corta sin avisar.** Para leer una vista completa usa `leerTodo` (`lib/supabase/leerTodo.ts`), ordenando por columnas que identifiquen cada fila. `.limit(5000)` no evita el corte.
- El cliente admin (`lib/supabase/admin.ts`) salta las políticas RLS. Úsalo solo en el servidor y después de verificar al usuario con `getUser()`.
