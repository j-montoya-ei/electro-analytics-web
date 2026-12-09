import { redirect } from 'next/navigation'

// La caracterización vive en '/'. Esta ruta se conserva para enlaces antiguos.
export default function CaracterizacionPage() {
  redirect('/')
}
