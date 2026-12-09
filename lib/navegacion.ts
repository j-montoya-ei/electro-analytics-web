// ═══════════════════════════════════════════════════════════
// Rutas de la app: única fuente para el menú lateral y el título del Header
// ═══════════════════════════════════════════════════════════
import {
  PieChart,
  Users,
  UserX,
  Clock,
  Timer,
  Fingerprint,
  Stethoscope,
  Coins,
  type LucideIcon,
} from 'lucide-react'

export type NavItem = { href: string; label: string; icon: LucideIcon }

export const navItems: NavItem[] = [
  { href: '/', label: 'Caracterización', icon: PieChart },
  { href: '/empleados', label: 'Empleados', icon: Users },
  { href: '/inasistencias', label: 'Inasistencias', icon: UserX },
  { href: '/llegadas-tarde', label: 'Llegadas tarde', icon: Clock },
  { href: '/horas-extras', label: 'Horas extras', icon: Timer },
  { href: '/marcas-fallidas', label: 'Marcas fallidas', icon: Fingerprint },
  { href: '/incapacidades', label: 'Incapacidades', icon: Stethoscope },
  { href: '/recaudo', label: 'Recaudo', icon: Coins },
]

// '/' solo se activa en la raíz; el resto también en sus subrutas
export function esRutaActiva(href: string, pathname: string) {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)
}

export function tituloDeRuta(pathname: string) {
  return navItems.find((item) => esRutaActiva(item.href, pathname))?.label ?? 'Gestión Humana'
}
