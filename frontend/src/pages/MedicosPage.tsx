import { useState } from 'react';
import { Stethoscope, RefreshCw, Search, MapPin, Building2 } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { Button } from '../components/ui/Button';
import { useQuery } from '@tanstack/react-query';
import { medicosService } from '../services/medicos.service';
import type { Medico } from '../types';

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
      {activo ? 'Activo' : 'Inactivo'}
    </span>
  );
}

// ─── Skeleton rows ────────────────────────────────────────────────────────────

function SkeletonRow() {
  return (
    <tr>
      {Array.from({ length: 6 }).map((_, i) => (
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
      <div className="h-3 w-28 bg-gray-100 rounded" />
      <div className="h-3 w-44 bg-gray-100 rounded" />
    </div>
  );
}

// ─── Card mobile ──────────────────────────────────────────────────────────────

function MedicoCard({ medico }: { medico: Medico }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-gray-900 text-sm">
            Dr. {medico.nombre} {medico.apellido}
          </p>
          <p className="text-xs text-gray-400 mt-0.5 font-mono">{medico.registroMedico}</p>
        </div>
        <ActiveBadge activo={medico.activo} />
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
        <div className="flex items-center gap-1.5">
          <Stethoscope size={12} className="text-purple-400 flex-shrink-0" />
          <span className="truncate">{medico.especialidad.nombre}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Building2 size={12} className="text-primary-400 flex-shrink-0" />
          <span className="truncate">{medico.sede.nombre}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <MapPin size={12} className="text-emerald-400 flex-shrink-0" />
          <span>{medico.sede.ciudad}</span>
        </div>
      </div>

      <div className="pt-1 border-t border-gray-50 text-xs text-gray-500">
        {medico.telefono} · {medico.email}
      </div>
    </div>
  );
}

// ─── Página principal ─────────────────────────────────────────────────────────

export function MedicosPage() {
  const [search, setSearch] = useState('');

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ['medicos-all'],
    queryFn: () => medicosService.getAll(1, 100),
    staleTime: 2 * 60 * 1000,
  });

  const allMedicos: Medico[] = data?.data ?? [];

  const filtered = allMedicos.filter((m) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      m.nombre.toLowerCase().includes(q) ||
      m.apellido.toLowerCase().includes(q) ||
      m.especialidad.nombre.toLowerCase().includes(q) ||
      m.sede.nombre.toLowerCase().includes(q) ||
      m.registroMedico.toLowerCase().includes(q)
    );
  });

  const empty = (
    <div className="py-16 text-center text-gray-400">
      <Stethoscope size={36} className="mx-auto mb-2 opacity-30" />
      <p className="text-sm">No se encontraron médicos</p>
    </div>
  );

  return (
    <div className="flex flex-col flex-1 overflow-auto">
      <Header
        title="Médicos"
        subtitle={`${allMedicos.length} médico${allMedicos.length !== 1 ? 's' : ''} registrado${allMedicos.length !== 1 ? 's' : ''}`}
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
            { label: 'Total médicos', value: allMedicos.length, color: 'bg-purple-600' },
            { label: 'Activos', value: allMedicos.filter((m) => m.activo).length, color: 'bg-emerald-500' },
            {
              label: 'Especialidades',
              value: new Set(allMedicos.map((m) => m.especialidad.id)).size,
              color: 'bg-primary-600',
            },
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
            placeholder="Buscar por nombre, especialidad, sede o registro…"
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
            : filtered.map((m) => <MedicoCard key={m.id} medico={m} />)}
        </div>

        {/* DESKTOP: tabla */}
        <div className="hidden md:block bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/60">
                  {['Médico', 'Registro', 'Especialidad', 'Sede', 'Contacto', 'Estado'].map(
                    (h) => (
                      <th
                        key={h}
                        className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap"
                      >
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {isLoading
                  ? Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)
                  : filtered.length === 0
                  ? (
                      <tr>
                        <td colSpan={6}>{empty}</td>
                      </tr>
                    )
                  : filtered.map((m) => (
                      <tr key={m.id} className="hover:bg-gray-50/70 transition-colors">
                        <td className="px-4 py-3.5">
                          <p className="font-medium text-gray-900">
                            Dr. {m.nombre} {m.apellido}
                          </p>
                          <p className="text-xs text-gray-400">{m.email}</p>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-gray-600">
                          {m.registroMedico}
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="inline-flex items-center gap-1.5 text-gray-700">
                            <Stethoscope size={13} className="text-purple-400" />
                            {m.especialidad.nombre}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="text-gray-800">{m.sede.nombre}</p>
                          <p className="text-xs text-gray-400">{m.sede.ciudad}</p>
                        </td>
                        <td className="px-4 py-3.5 text-gray-600">{m.telefono}</td>
                        <td className="px-4 py-3.5">
                          <ActiveBadge activo={m.activo} />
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
