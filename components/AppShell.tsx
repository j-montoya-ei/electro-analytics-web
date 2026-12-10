// ═══════════════════════════════════════════════════════════
// AppShell - Estado del menú compartido entre Sidebar y Header
// Escritorio: expandido / minimizado / oculto (se recuerda entre recargas)
// Celular: panel deslizante que se abre desde el Header
// ═══════════════════════════════════════════════════════════
'use client'
import { useEffect, useState, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import Sidebar, { type SidebarMode } from '@/components/Sidebar'
import Header from '@/components/Header'

export default function AppShell({
  userEmail,
  children,
}: {
  userEmail: string | undefined
  children: ReactNode
}) {
  const pathname = usePathname()
  const [mode, setMode] = useState<SidebarMode>('expanded')
  const [mounted, setMounted] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  // Lee la preferencia guardada después de montar, para no romper la hidratación
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage solo existe en el navegador
    setMounted(true)
    const saved = localStorage.getItem('sidebar-mode')
    if (saved === 'expanded' || saved === 'collapsed' || saved === 'hidden') {
      setMode(saved)
    }
  }, [])
  useEffect(() => {
    if (mounted) localStorage.setItem('sidebar-mode', mode)
  }, [mode, mounted])

  // Al navegar se cierra el panel móvil (ajuste durante el render, sin efecto)
  const [rutaAnterior, setRutaAnterior] = useState(pathname)
  if (pathname !== rutaAnterior) {
    setRutaAnterior(pathname)
    setMobileOpen(false)
  }

  // Panel móvil abierto: Esc lo cierra y la página de fondo no hace scroll
  useEffect(() => {
    if (!mobileOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMobileOpen(false)
    document.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
    }
  }, [mobileOpen])

  return (
    <div className="flex min-h-screen bg-transparent">
      <Sidebar
        mode={mode}
        onModeChange={setMode}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          userEmail={userEmail}
          onOpenMobileMenu={() => setMobileOpen(true)}
          onShowDesktopMenu={mode === 'hidden' ? () => setMode('expanded') : undefined}
        />
        <main className="flex-1 overflow-x-auto p-4 md:p-8">{children}</main>
      </div>
    </div>
  )
}
