'use client'

import { usePathname } from 'next/navigation'
import { LogOut, Menu } from 'lucide-react'
import { logout } from '@/app/logout/actions'
import { tituloDeRuta } from '@/lib/navegacion'

function getInitials(email: string | undefined) {
  if (!email) return '?'
  const namePart = email.split('@')[0]
  const parts = namePart.split(/[._-]/).filter(Boolean)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return namePart.substring(0, 2).toUpperCase()
}

const botonMenu =
  'flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900'

export default function Header({
  userEmail,
  onOpenMobileMenu,
  onShowDesktopMenu,
}: {
  userEmail: string | undefined
  onOpenMobileMenu: () => void
  /** Solo llega cuando el menú de escritorio está oculto */
  onShowDesktopMenu?: () => void
}) {
  const pathname = usePathname()
  const title = tituloDeRuta(pathname)

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-gray-200/80 bg-white/95 px-3 shadow-[0_1px_3px_rgba(16,24,40,0.04)] backdrop-blur md:px-8">
      {/* Izquierda: botón de menú + título del módulo */}
      <div className="flex min-w-0 items-center gap-2 md:gap-3">
        <button type="button" onClick={onOpenMobileMenu} className={`${botonMenu} md:hidden`} aria-label="Abrir menú">
          <Menu className="h-5 w-5" />
        </button>
        {onShowDesktopMenu && (
          <button
            type="button"
            onClick={onShowDesktopMenu}
            className={`${botonMenu} hidden md:flex`}
            title="Mostrar menú"
            aria-label="Mostrar menú"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}
        <span className="hidden h-7 w-1 shrink-0 rounded-full bg-[#F6D000] md:block" aria-hidden="true" />
        <h1 className="truncate text-lg font-bold tracking-tight text-gray-900 md:text-xl">{title}</h1>
        <span className="hidden shrink-0 text-sm text-gray-400 lg:inline">· Gestión Humana</span>
      </div>

      {/* Derecha: usuario + logout */}
      <div className="flex shrink-0 items-center gap-1.5 md:gap-3">
        <div className="flex items-center gap-2">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#00369C] text-sm font-semibold text-white ring-4 ring-blue-50"
            title={userEmail}
          >
            {getInitials(userEmail)}
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-medium leading-tight text-gray-900">{userEmail?.split('@')[0]}</p>
            <p className="text-xs leading-tight text-gray-500">{userEmail?.split('@')[1]}</p>
          </div>
        </div>

        <div className="hidden h-8 w-px bg-gray-200 sm:block" />

        <form action={logout}>
          <button
            type="submit"
            className="flex h-10 items-center gap-2 rounded-lg px-2.5 text-sm font-medium text-gray-600 transition-colors hover:bg-red-50 hover:text-red-600 sm:px-3"
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Salir</span>
          </button>
        </form>
      </div>
    </header>
  )
}
