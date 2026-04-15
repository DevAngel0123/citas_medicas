import { type ReactNode } from 'react';
import { Bell, LogOut, Shield } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface HeaderProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}

export function Header({ title, subtitle, actions }: HeaderProps) {
  const { user, logout, isAdmin } = useAuth();

  return (
    <header className="bg-white border-b border-gray-100 px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
      <div className="flex items-center justify-between gap-3">
        {/* Título */}
        <div className="min-w-0">
          <h1 className="text-base sm:text-xl font-bold text-gray-900 truncate">{title}</h1>
          {subtitle && (
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5 hidden sm:block">{subtitle}</p>
          )}
        </div>

        {/* Acciones */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {actions && <div className="flex items-center gap-2">{actions}</div>}

          <div className="flex items-center gap-1 sm:gap-2 ml-1 sm:ml-2 pl-2 sm:pl-3 border-l border-gray-100">
            <button className="p-2 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition-colors relative">
              <Bell size={16} />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full" />
            </button>

            {/* User info */}
            <div className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-gray-50 transition-colors">
              <div className="w-7 h-7 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0 relative">
                <span className="text-xs font-bold text-primary-600">
                  {user?.nombre.charAt(0).toUpperCase() ?? 'U'}
                </span>
                {isAdmin && (
                  <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-amber-400 rounded-full flex items-center justify-center">
                    <Shield size={8} className="text-white" />
                  </div>
                )}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-semibold text-gray-800 leading-tight truncate max-w-[120px]">
                  {user?.nombre ?? 'Usuario'}
                </p>
                <p className="text-[10px] text-gray-400 leading-tight">
                  {isAdmin ? 'Administrador' : 'Usuario'}
                </p>
              </div>
            </div>

            {/* Logout */}
            <button
              onClick={logout}
              title="Cerrar sesión"
              className="p-2 rounded-xl text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
