import { NavLink } from 'react-router-dom';
import { CalendarDays, LayoutDashboard, Stethoscope, Building2, Users, X } from 'lucide-react';
import clsx from 'clsx';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/citas/nueva', icon: CalendarDays, label: 'Nueva Cita' },
  { to: '/medicos', icon: Stethoscope, label: 'Médicos' },
  { to: '/especialidades', icon: Users, label: 'Especialidades' },
  { to: '/sedes', icon: Building2, label: 'Sedes' },
];

interface SidebarProps {
  onClose?: () => void;
}

export function Sidebar({ onClose }: SidebarProps) {
  return (
    <aside className="w-64 bg-white border-r border-gray-100 flex flex-col h-full min-h-screen">
      {/* Logo + botón cierre mobile */}
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-primary-600 rounded-xl flex items-center justify-center flex-shrink-0">
            <CalendarDays size={18} className="text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900">MediCitas</p>
            <p className="text-xs text-gray-400">Sistema de Citas</p>
          </div>
        </div>

        {/* Solo visible en mobile */}
        <button
          onClick={onClose}
          className="md:hidden p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
        >
          <X size={18} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        <p className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
          Gestión
        </p>

        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={onClose}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                isActive
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={18} className={isActive ? 'text-primary-600' : 'text-gray-400'} />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="px-6 py-4 border-t border-gray-100">
        <p className="text-xs text-gray-400">v1.0.0 — QSC Soluciones</p>
      </div>
    </aside>
  );
}
