import { Search, SlidersHorizontal, X } from 'lucide-react';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { useEspecialidades } from '../../hooks/useEspecialidades';
import type { CitaFilters as Filters } from '../../types';

interface CitaFiltersProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

const estadoOptions = [
  { value: 'AGENDADA', label: 'Agendada' },
  { value: 'COMPLETADA', label: 'Completada' },
  { value: 'CANCELADA', label: 'Cancelada' },
];

export function CitaFilters({ filters, onChange }: CitaFiltersProps) {
  const { especialidades } = useEspecialidades();

  const hasActiveFilters =
    filters.search || filters.estado || filters.medicoId || filters.especialidadId || filters.fecha;

  const update = (patch: Partial<Filters>) => onChange({ ...filters, ...patch });

  const clearAll = () =>
    onChange({ search: '', estado: '', medicoId: '', especialidadId: '', fecha: '' });

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-4">
      <div className="flex items-center gap-2 mb-3">
        <SlidersHorizontal size={15} className="text-gray-400" />
        <span className="text-sm font-medium text-gray-700">Filtros</span>
        {hasActiveFilters && (
          <button
            onClick={clearAll}
            className="ml-auto flex items-center gap-1 text-xs text-primary-600 hover:text-primary-700 font-medium"
          >
            <X size={13} />
            Limpiar filtros
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {/* Búsqueda */}
        <div className="relative lg:col-span-2">
          <Search
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
          />
          <input
            type="text"
            placeholder="Buscar paciente o documento..."
            value={filters.search}
            onChange={(e) => update({ search: e.target.value })}
            className="w-full rounded-xl border border-gray-200 pl-9 pr-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors hover:border-gray-300"
          />
        </div>

        {/* Fecha */}
        <input
          type="date"
          value={filters.fecha}
          onChange={(e) => update({ fecha: e.target.value })}
          className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors hover:border-gray-300"
        />

        {/* Estado */}
        <Select
          options={estadoOptions}
          placeholder="Todos los estados"
          value={filters.estado}
          onChange={(e) => update({ estado: e.target.value as Filters['estado'] })}
        />

        {/* Especialidad */}
        <Select
          options={especialidades.map((e) => ({ value: e.id, label: e.nombre }))}
          placeholder="Todas las especialidades"
          value={filters.especialidadId}
          onChange={(e) => update({ especialidadId: e.target.value })}
        />
      </div>
    </div>
  );
}
