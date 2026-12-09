// ═══════════════════════════════════════════════════════════
// Tamaño máximo de los Excel que se cargan en /api/*/cargar.
// Evita que un archivo enorme agote la memoria del servidor.
// ═══════════════════════════════════════════════════════════
import { NextResponse, type NextRequest } from 'next/server'

export const MAX_MB_EXCEL = 10
const MAX_BYTES = MAX_MB_EXCEL * 1024 * 1024

const demasiadoGrande = () =>
  NextResponse.json(
    { error: `El archivo supera el máximo de ${MAX_MB_EXCEL} MB` },
    { status: 413 },
  )

/** Revisa el tamaño declarado de la petición antes de leerla. */
export function rechazarSiPeticionGrande(request: NextRequest) {
  const largo = Number(request.headers.get('content-length') ?? 0)
  return largo > MAX_BYTES ? demasiadoGrande() : null
}

/** Revisa el tamaño real del archivo recibido. */
export function rechazarSiArchivoGrande(file: File) {
  return file.size > MAX_BYTES ? demasiadoGrande() : null
}
