import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Eye, Pencil, XCircle, Calendar,
  ChevronUp, ChevronDown, Clock, MapPin, Stethoscope,
} from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { EstadoBadge } from './EstadoBadge';
import { ConfirmModal } from '../ui/Modal';
import { useActualizarCita } from '../../hooks/useCitas';
import type { Cita, EstadoCita } from '../../types';

interface CitasTableProps {
  citas: Cita[];
  loading?: boolean;
}

type SortKey = 'fecha' | 'pacienteNombre' | 'estado';
type SortDir = 'asc' | 'desc';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatFecha(fecha: string) {
  try {
    return format(new Date(fecha + 'T00:00:00'), 'd MMM yyyy', { locale: es });
  } catch {
    return fecha;
  }
}

function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  if (!active) return <ChevronUp size={13} className="opacity-20" />;
  return dir === 'asc' ? <ChevronUp size={13} /> : <ChevronDown size={13} />;
}

function SkeletonRow() {
  return (
    <tr>
      {Array.from({ length: 8 }).map((_, i) => (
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
        <div className="h-4 w-32 bg-gray-100 rounded" />
        <div className="h-5 w-20 bg-gray-100 rounded-full" />
      </div>
      <div className="h-3 w-24 bg-gray-100 rounded" />
      <div className="h-3 w-40 bg-gray-100 rounded" />
    </div>
  );
}

// ─── Card de cita (mobile) ────────────────────────────────────────────────────

function CitaCard({
  cita,
  onView,
  onEdit,
  onCancel,
}: {
  cita: Cita;
  onView: () => void;
  onEdit: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-4 space-y-3">
      {/* Cabecera: nombre + estado */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-gray-900 text-sm">{cita.pacienteNombre}</p>
          <p className="text-xs text-gray-400 mt-0.5">Doc: {cita.pacienteDocumento}</p>
        </div>
        <EstadoBadge estado={cita.estado} />
      </div>

      {/* Detalles */}
      <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
        <div className="flex items-center gap-1.5">
          <Calendar size={12} className="text-primary-400 flex-shrink-0" />
          <span>{formatFecha(cita.fecha)}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock size={12} className="text-primary-400 flex-shrink-0" />
          <span>{cita.horaInicio} – {cita.horaFin}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Stethoscope size={12} className="text-purple-400 flex-shrink-0" />
          <span className="truncate">Dr. {cita.medico.apellido}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <MapPin size={12} className="text-emerald-400 flex-shrink-0" />
          <span className="truncate">{cita.sede.nombre}</span>
        </div>
      </div>

      <p className="text-xs text-gray-500 truncate">{cita.especialidad.nombre}</p>

      {/* Acciones */}
      <div className="flex items-center gap-2 pt-1 border-t border-gray-50">
        <button
          onClick={onView}
          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium text-gray-600 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
        >
          <Eye size={13} /> Ver
        </button>
        {cita.estado === 'AGENDADA' && (
          <>
            <button
              onClick={onEdit}
              className="flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium text-amber-600 bg-amber-50 rounded-xl hover:bg-amber-100 transition-colors"
            >
              <Pencil size={13} /> Editar
            </button>
            <button
              onClick={onCancel}
              className="flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium text-red-600 bg-red-50 rounded-xl hover:bg-red-100 transition-colors"
            >
              <XCircle size={13} /> Cancelar
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Modal de detalle ─────────────────────────────────────────────────────────

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-gray-400">{label}</p>
      <p className="text-sm font-medium text-gray-800 mt-0.5">{value}</p>
    </div>
  );
}

function DetailModal({
  cita,
  onClose,
  onEdit,
}: {
  cita: Cita;
  onClose: () => void;
  onEdit: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" onClick={onClose}>
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" />
      <div className="flex min-h-full items-end sm:items-center justify-center p-0 sm:p-4">
        <div
          className="relative bg-white w-full sm:max-w-lg sm:rounded-2xl rounded-t-2xl shadow-xl p-5 sm:p-6"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-start justify-between mb-5">
            <div>
              <h2 className="text-base font-bold text-gray-900">Detalle de Cita</h2>
              <p className="text-xs text-gray-400 mt-0.5 font-mono truncate max-w-[220px]">{cita.id}</p>
            </div>
            <EstadoBadge estado={cita.estado} />
          </div>

          <div className="space-y-4">
            <section>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Paciente</p>
              <div className="grid grid-cols-2 gap-3">
                <DetailItem label="Nombre" value={cita.pacienteNombre} />
                <DetailItem label="Documento" value={cita.pacienteDocumento} />
                <DetailItem label="Teléfono" value={cita.pacienteTelefono} />
              </div>
            </section>
            <section>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Cita</p>
              <div className="grid grid-cols-2 gap-3">
                <DetailItem label="Fecha" value={formatFecha(cita.fecha)} />
                <DetailItem label="Horario" value={`${cita.horaInicio} – ${cita.horaFin}`} />
                <DetailItem label="Médico" value={`Dr. ${cita.medico.nombre} ${cita.medico.apellido}`} />
                <DetailItem label="Especialidad" value={cita.especialidad.nombre} />
                <DetailItem label="Sede" value={cita.sede.nombre} />
              </div>
            </section>
            {cita.notas && (
              <section>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Notas</p>
                <p className="text-sm text-gray-700 bg-gray-50 rounded-xl p-3">{cita.notas}</p>
              </section>
            )}
          </div>

          <div className="flex justify-end gap-2 mt-5 pt-4 border-t border-gray-100">
            {cita.estado === 'AGENDADA' && (
              <button
                onClick={onEdit}
                className="px-4 py-2 text-sm font-medium text-primary-700 bg-primary-50 rounded-xl hover:bg-primary-100 transition-colors"
              >
                Editar cita
              </button>
            )}
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Componente principal ─────────────────────────────────────────────────────

export function CitasTable({ citas, loading }: CitasTableProps) {
  const navigate = useNavigate();
  const actualizarMutation = useActualizarCita();

  const [sortKey, setSortKey] = useState<SortKey>('fecha');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [confirmCancel, setConfirmCancel] = useState<Cita | null>(null);
  const [detailCita, setDetailCita] = useState<Cita | null>(null);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('asc'); }
  };

  const sorted = [...citas].sort((a, b) => {
    const av = sortKey === 'fecha' ? a.fecha + a.horaInicio : a[sortKey];
    const bv = sortKey === 'fecha' ? b.fecha + b.horaInicio : b[sortKey];
    return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
  });

  const handleCancel = async () => {
    if (!confirmCancel) return;
    await actualizarMutation.mutateAsync({
      id: confirmCancel.id,
      payload: { estado: 'CANCELADA' as EstadoCita },
    });
    setConfirmCancel(null);
  };

  const handleEdit = (id: string) => navigate(`/citas/${id}/editar`);

  const empty = (
    <div className="py-16 text-center text-gray-400">
      <Calendar size={36} className="mx-auto mb-2 opacity-30" />
      <p className="text-sm">No se encontraron citas</p>
    </div>
  );

  return (
    <>
      {/* ── MOBILE: cards (< md) ── */}
      <div className="md:hidden space-y-3">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
          : sorted.length === 0
          ? empty
          : sorted.map((cita) => (
              <CitaCard
                key={cita.id}
                cita={cita}
                onView={() => setDetailCita(cita)}
                onEdit={() => handleEdit(cita.id)}
                onCancel={() => setConfirmCancel(cita)}
              />
            ))}
      </div>

      {/* ── DESKTOP: tabla (≥ md) ── */}
      <div className="hidden md:block bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/60">
                {([
                  { key: 'pacienteNombre' as SortKey, label: 'Paciente' },
                  { key: null, label: 'Documento' },
                  { key: 'fecha' as SortKey, label: 'Fecha / Hora' },
                  { key: null, label: 'Médico' },
                  { key: null, label: 'Especialidad' },
                  { key: null, label: 'Sede' },
                  { key: 'estado' as SortKey, label: 'Estado' },
                  { key: null, label: 'Acciones' },
                ] as const).map(({ key, label }) => (
                  <th
                    key={label}
                    className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap"
                  >
                    {key ? (
                      <button
                        onClick={() => toggleSort(key)}
                        className="flex items-center gap-1 hover:text-gray-800 transition-colors"
                      >
                        {label}
                        <SortIcon active={sortKey === key} dir={sortDir} />
                      </button>
                    ) : label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading
                ? Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
                : sorted.length === 0
                ? <tr><td colSpan={8}>{empty}</td></tr>
                : sorted.map((cita) => (
                    <tr key={cita.id} className="hover:bg-gray-50/70 transition-colors group">
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-gray-900">{cita.pacienteNombre}</p>
                        <p className="text-xs text-gray-400">{cita.pacienteTelefono}</p>
                      </td>
                      <td className="px-4 py-3.5 text-gray-600">{cita.pacienteDocumento}</td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-gray-800">{formatFecha(cita.fecha)}</p>
                        <p className="text-xs text-gray-400">{cita.horaInicio} – {cita.horaFin}</p>
                      </td>
                      <td className="px-4 py-3.5 text-gray-800 whitespace-nowrap">
                        Dr. {cita.medico.nombre} {cita.medico.apellido}
                      </td>
                      <td className="px-4 py-3.5 text-gray-600">{cita.especialidad.nombre}</td>
                      <td className="px-4 py-3.5 text-gray-600">{cita.sede.nombre}</td>
                      <td className="px-4 py-3.5">
                        <EstadoBadge estado={cita.estado} />
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            title="Ver detalle"
                            onClick={() => setDetailCita(cita)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 transition-colors"
                          >
                            <Eye size={15} />
                          </button>
                          {cita.estado === 'AGENDADA' && (
                            <>
                              <button
                                title="Editar / Reprogramar"
                                onClick={() => handleEdit(cita.id)}
                                className="p-1.5 rounded-lg text-gray-400 hover:text-amber-600 hover:bg-amber-50 transition-colors"
                              >
                                <Pencil size={15} />
                              </button>
                              <button
                                title="Cancelar cita"
                                onClick={() => setConfirmCancel(cita)}
                                className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                              >
                                <XCircle size={15} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal cancelar */}
      <ConfirmModal
        open={!!confirmCancel}
        onClose={() => setConfirmCancel(null)}
        onConfirm={handleCancel}
        loading={actualizarMutation.isPending}
        title="Cancelar cita"
        description={`¿Seguro que deseas cancelar la cita de ${confirmCancel?.pacienteNombre}? Esta acción no se puede deshacer.`}
        confirmLabel="Sí, cancelar cita"
      />

      {/* Modal detalle */}
      {detailCita && (
        <DetailModal
          cita={detailCita}
          onClose={() => setDetailCita(null)}
          onEdit={() => { setDetailCita(null); handleEdit(detailCita.id); }}
        />
      )}
    </>
  );
}
