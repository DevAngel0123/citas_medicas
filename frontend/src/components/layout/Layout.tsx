import { type ReactNode, useState } from 'react';
import { Sidebar } from './Sidebar';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Overlay mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/40 backdrop-blur-sm md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
          fixed inset-y-0 left-0 z-30 transform transition-transform duration-300 ease-in-out
          md:relative md:translate-x-0 md:flex md:flex-shrink-0
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <Sidebar onClose={() => setSidebarOpen(false)} />
      </div>

      {/* Contenido principal */}
      <main className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Inyectar el toggle al primer hijo (Header) vía context sería ideal,
            pero aquí pasamos el setter como prop al children usando cloneElement
            sería complejo; usamos un wrapper simple */}
        {children}
      </main>

      {/* Botón hamburguesa fijo en mobile */}
      <button
        onClick={() => setSidebarOpen(true)}
        className="
          fixed bottom-5 right-5 z-40
          md:hidden
          w-12 h-12 bg-primary-600 text-white rounded-2xl shadow-lg
          flex items-center justify-center
          hover:bg-primary-700 active:scale-95 transition-all
        "
        aria-label="Abrir menú"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>
    </div>
  );
}
