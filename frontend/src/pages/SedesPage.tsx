import { useState } from 'react';
import { Building2, RefreshCw, Search, MapPin, Phone } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { Button } from '../components/ui/Button';
import { useQuery } from '@tanstack/react-query';
import { sedesService } from '../services/sedes.service';
import type { Sede } from '../types';

// ─── Badge de estado ──────────────────────────────────────────────────────────

function ActiveBadge({ activo }: { activo: boolean }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
        activo ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full mr-1.5 ${activo ? 'bg-emerald-500' : 'bg-gray-400'}`}
      />
      {activo ? 'Activa' : 'Inactiva'}
    </span>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function SkeletonRow() {
  return (
    <tr>
      {Array.from({ length: 5 }).map((_, i) => (
        <td key={i} className="px-4 py-3.5">
          <div className="h-4 bg-gray-100 rounded-lg animate-pulse" />
        </td>
      ))}
    </tr>
  );
}

function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-4 space-y-3 animate-pulse">
      <div className="flex justify-between">
        <div className="h-4 w-36 bg-gray-100 rounded" />
        <div className="h-5 w-16 bg-gray-100 rounded-full" />
      </div>
      <div className="h-3 w-32 bg-gray-100 rounded" />
      <div className="h-3 w-full bg-gray-100 rounded" />
    </div>
  );
}

// ─── Card mobile ──────────────────────────────────────────────────────────────

function SedeCard({ sede }: { sede: Sede }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-emerald-50 rounded-xl flex items-center justify-center flex-shrink-0">
            <Building2 size={15} className="text-emerald-600" />
          </div>
          <div>
            <p className="font-semibold text-gray-900 text-sm">{sede.nombre}</p>
            <p className="text-xs text-gray-400">{sede.ciudad}</p>
          </div>
        </div>
        <ActiveBadge activo={sede.activo} />
      </div>

      <div className="space-y-1.5 text-xs text-gray-600">
        <div className="flex items-start gap-1.5">
          <MapPin size={12} className="text-emerald-400 flex-shrink-0 mt-0.5" />
          <span>{sede.direccion}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Phone size={12} className="text-primary-400 flex-shrink-0" />
          <span>{sede.telefono}</span>
        </div>
      </div>
    </div>
  );
}

// ─── Página principal ─────────────────────────────────────────────────────────

export function SedesPage() {
  const [search, setSearch] = useState('');

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ['sedes-all'],
    queryFn: () => sedesService.getAll(1, 100),
    staleTime: 2 * 60 * 1000,
  });

  const allSedes: Sede[] = data?.data ?? [];

  const ciudades = [...new Set(allSedes.map((s) => s.ciudad))];

  const filtered = allSedes.filter((s) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      s.nombre.toLowerCase().includes(q) ||
      s.ciudad.toLowerCase().includes(q) ||
      s.direccion.toLowerCase().includes(q)
    );
  });

  const empty = (
    <div className="py-16 text-center text-gray-400">
      <Building2 size={36} className="mx-auto mb-2 opacity-30" />
      <p className="text-sm">No se encontraron sedes</p>
    </div>
  );

  return (
    <div className="flex flex-col flex-1 overflow-auto">
      <Header
        title="Sedes"
        subtitle={`${allSedes.length} sede${allSedes.length !== 1 ? 's' : ''} registrada${allSedes.length !== 1 ? 's' : ''}`}
        actions={
          <Button variant="ghost" size="sm" onClick={() => refetch()} loading={isFetching}>
            <RefreshCw size={14} />
            Actualizar
          </Button>
        }
      />

      <div className="flex-1 px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            { label: 'Total sedes', value: allSedes.length, color: 'bg-emerald-600' },
            { label: 'Activas', value: allSedes.filter((s) => s.activo).length, color: 'bg-primary-600' },
            { label: 'Ciudades', value: ciudades.length, color: 'bg-amber-500' },
          ].map(({ label, value, color }) => (
            <div
              key={label}
              className="bg-white rounded-2xl border border-gray-100 shadow-card px-5 py-4 flex items-center gap-3"
            >
              <div className={`w-9 h-9 ${color} rounded-xl flex-shrink-0`} />
              <div>
                <p className="text-xl font-bold text-gray-900">{value}</p>
                <p className="text-xs text-gray-500">{label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Búsqueda */}
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por nombre, ciudad o dirección…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
          />
        </div>

        {/* MOBILE: cards */}
        <div className="md:hidden space-y-3">
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
            : filtered.length === 0
            ? empty
            : filtered.map((s) => <SedeCard key={s.id} sede={s} />)}
        </div>

        {/* DESKTOP: tabla */}
        <div className="hidden md:block bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/60">
                  {['Sede', 'Ciudad', 'Dirección', 'Teléfono', 'Estado'].map((h) => (
                    <th
                      key={h}
                      className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {isLoading
                  ? Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
                  : filtered.length === 0
                  ? (
                      <tr>
                        <td colSpan={5}>{empty}</td>
                      </tr>
                    )
                  : filtered.map((s) => (
                      <tr key={s.id} className="hover:bg-gray-50/70 transition-colors">
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 bg-emerald-50 rounded-xl flex items-center justify-center flex-shrink-0">
                              <Building2 size={14} className="text-emerald-600" />
                            </div>
                            <p className="font-medium text-gray-900">{s.nombre}</p>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-gray-700">{s.ciudad}</td>
                        <td className="px-4 py-3.5 text-gray-600">{s.direccion}</td>
                        <td className="px-4 py-3.5 text-gray-600">{s.telefono}</td>
                        <td className="px-4 py-3.5">
                          <ActiveBadge activo={s.activo} />
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
