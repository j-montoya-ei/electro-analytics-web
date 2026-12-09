// ═══════════════════════════════════════════════════════════
// Componente Sidebar - Navegación lateral
// Escritorio: barra colapsable. Celular: panel deslizante.
// Gestión Humana · Electroingeniería
// ═══════════════════════════════════════════════════════════
'use client'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { ChevronLeft, ChevronRight, PanelLeftClose, X } from 'lucide-react'
import { navItems, esRutaActiva } from '@/lib/navegacion'

export type SidebarMode = 'expanded' | 'collapsed' | 'hidden'

function Logo({ compacto }: { compacto: boolean }) {
  return compacto ? (
    <Image
      src="/logos/electroingenieria-isotipo.png"
      alt="Electroingeniería"
      width={32}
      height={32}
      className="object-contain brightness-0 invert"
    />
  ) : (
    <Image
      src="/logos/electroingenieria-logo.png"
      alt="Electroingeniería"
      width={160}
      height={40}
      className="object-contain brightness-0 invert"
    />
  )
}

function ListaNavegacion({ compacto }: { compacto: boolean }) {
  const pathname = usePathname()
  return (
    <nav className="flex-1 space-y-1 overflow-y-auto px-2 py-5" aria-label="Módulos">
      {!compacto && (
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-blue-200">
          Módulos
        </p>
      )}
      {navItems.map((item) => {
        const isActive = esRutaActiva(item.href, pathname)
        const Icon = item.icon
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? 'page' : undefined}
            className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
              isActive
                ? 'bg-white font-semibold text-[#092d6b] shadow-sm'
                : 'text-blue-100 hover:bg-white/10 hover:text-white'
            } ${compacto ? 'justify-center' : ''}`}
            title={compacto ? item.label : undefined}
            aria-label={compacto ? item.label : undefined}
          >
            <Icon className="h-[18px] w-[18px] shrink-0" />
            {!compacto && <span>{item.label}</span>}
          </Link>
        )
      })}
    </nav>
  )
}

export default function Sidebar({
  mode,
  onModeChange,
  mobileOpen,
  onMobileClose,
}: {
  mode: SidebarMode
  onModeChange: (mode: SidebarMode) => void
  mobileOpen: boolean
  onMobileClose: () => void
}) {
  const collapsed = mode === 'collapsed'

  return (
    <>
      {/* ── Escritorio (≥ md). En modo oculto se vuelve a mostrar desde el Header ── */}
      {mode !== 'hidden' && (
        <aside
          className={`sticky top-0 hidden h-screen shrink-0 border-r border-[#123b78] bg-[#092d6b] transition-all duration-300 md:flex md:flex-col ${
            collapsed ? 'w-16' : 'w-60'
          }`}
        >
          <div className="flex h-16 items-center justify-center border-b border-white/15 px-4">
            <Logo compacto={collapsed} />
          </div>
          <ListaNavegacion compacto={collapsed} />
          <div className={`border-t border-white/15 ${collapsed ? 'flex flex-col' : 'flex flex-row'}`}>
            <button
              type="button"
              onClick={() => onModeChange(collapsed ? 'expanded' : 'collapsed')}
              className="flex h-12 flex-1 items-center justify-center text-blue-200 transition-colors hover:bg-white/10 hover:text-white"
              title={collapsed ? 'Expandir menú' : 'Minimizar menú'}
              aria-label={collapsed ? 'Expandir menú' : 'Minimizar menú'}
            >
              {collapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
            </button>
            <button
              type="button"
              onClick={() => onModeChange('hidden')}
              className={`flex h-12 flex-1 items-center justify-center border-white/15 text-blue-200 transition-colors hover:bg-white/10 hover:text-white ${
                collapsed ? 'border-t' : 'border-l'
              }`}
              title="Ocultar menú"
              aria-label="Ocultar menú"
            >
              <PanelLeftClose className="h-5 w-5" />
            </button>
          </div>
        </aside>
      )}

      {/* ── Celular (< md): panel deslizante sobre el contenido ── */}
      <div
        className={`fixed inset-0 z-50 md:hidden ${mobileOpen ? '' : 'pointer-events-none'}`}
        aria-hidden={!mobileOpen}
      >
        <div
          className={`absolute inset-0 bg-slate-900/50 transition-opacity duration-200 ${
            mobileOpen ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={onMobileClose}
        />
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Menú de navegación"
          inert={!mobileOpen}
          className={`absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-[#092d6b] shadow-xl transition-transform duration-200 ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex h-16 items-center justify-between border-b border-white/15 px-4">
            <Logo compacto={false} />
            <button
              type="button"
              onClick={onMobileClose}
              className="flex h-10 w-10 items-center justify-center rounded-md text-blue-100 hover:bg-white/10 hover:text-white"
              aria-label="Cerrar menú"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <ListaNavegacion compacto={false} />
        </aside>
      </div>
    </>
  )
}
