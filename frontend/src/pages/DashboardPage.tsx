import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, RefreshCw, CalendarCheck, CalendarX, Clock4 } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { Button } from '../components/ui/Button';
import { CitaFilters } from '../components/citas/CitaFilters';
import { CitasTable } from '../components/citas/CitasTable';
import { Pagination } from '../components/ui/Pagination';
import { useCitas } from '../hooks/useCitas';
import type { CitaFilters as Filters, Cita } from '../types';

const LIMIT = 50;

const emptyFilters: Filters = {
  search: '',
  estado: '',
  medicoId: '',
  especialidadId: '',
  fecha: '',
};

// ─── Tarjeta de estadística ───────────────────────────────────────────────────
function StatCard({
  label, value, icon: Icon, color,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-card px-5 py-4 flex items-center gap-4">
      <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center flex-shrink-0`}>
        <Icon size={20} className="text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-xs text-gray-500 mt-0.5">{label}</p>
      </div>
    </div>
  );
}

export function DashboardPage() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [page, setPage] = useState(1);

  const { data, isLoading, refetch, isFetching } = useCitas(1, LIMIT);
  const allCitas: Cita[] = data?.data ?? [];

  // Estadísticas generales
  const stats = useMemo(() => ({
    agendadas: allCitas.filter((c) => c.estado === 'AGENDADA').length,
    completadas: allCitas.filter((c) => c.estado === 'COMPLETADA').length,
    canceladas: allCitas.filter((c) => c.estado === 'CANCELADA').length,
  }), [allCitas]);

  // Filtrado client-side
  const filtered = useMemo(() => {
    return allCitas.filter((c) => {
      if (
        filters.search &&
        !c.pacienteNombre.toLowerCase().includes(filters.search.toLowerCase()) &&
        !c.pacienteDocumento.includes(filters.search)
      ) return false;
      if (filters.estado && c.estado !== filters.estado) return false;
      if (filters.medicoId && c.medico.id !== filters.medicoId) return false;
      if (filters.especialidadId && c.especialidad.id !== filters.especialidadId) return false;
      if (filters.fecha && c.fecha !== filters.fecha) return false;
      return true;
    });
  }, [allCitas, filters]);

  // Paginación client-side sobre resultados filtrados
  const totalPages = Math.ceil(filtered.length / 10);
  const paginated = filtered.slice((page - 1) * 10, page * 10);

  const handleFilterChange = (f: Filters) => {
    setFilters(f);
    setPage(1);
  };

  return (
    <div className="flex flex-col flex-1 overflow-auto">
      <Header
        title="Citas Médicas"
        subtitle="Gestión y seguimiento de agenda médica"
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => refetch()}
              loading={isFetching}
            >
              <RefreshCw size={14} />
              Actualizar
            </Button>
            <Button size="sm" onClick={() => navigate('/citas/nueva')}>
              <Plus size={16} />
              Nueva cita
            </Button>
          </div>
        }
      />

      <div className="flex-1 px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        {/* Estadísticas */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            label="Citas agendadas"
            value={stats.agendadas}
            icon={Clock4}
            color="bg-primary-600"
          />
          <StatCard
            label="Completadas"
            value={stats.completadas}
            icon={CalendarCheck}
            color="bg-emerald-500"
          />
          <StatCard
            label="Canceladas"
            value={stats.canceladas}
            icon={CalendarX}
            color="bg-red-500"
          />
        </div>

        {/* Filtros */}
        <CitaFilters filters={filters} onChange={handleFilterChange} />

        {/* Tabla */}
        <CitasTable citas={paginated} loading={isLoading} />

        {/* Paginación */}
        {filtered.length > 0 && (
          <Pagination
            page={page}
            totalPages={totalPages}
            total={filtered.length}
            limit={10}
            onPageChange={setPage}
          />
        )}
      </div>
    </div>
  );
}
