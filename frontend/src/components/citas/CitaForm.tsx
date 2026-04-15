import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Calendar, Stethoscope, AlignLeft } from 'lucide-react';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { TimeSelect } from '../ui/TimeSelect';
import { Button } from '../ui/Button';
import { useEspecialidades } from '../../hooks/useEspecialidades';
import { useMedicos } from '../../hooks/useMedicos';
import { useCrearCita, useActualizarCita } from '../../hooks/useCitas';
import type { Cita, CreateCitaPayload, EstadoCita } from '../../types';

interface CitaFormProps {
  citaExistente?: Cita;
}

interface FormErrors {
  [key: string]: string;
}

const estadoOptions = [
  { value: 'AGENDADA', label: 'Agendada' },
  { value: 'COMPLETADA', label: 'Completada' },
  { value: 'CANCELADA', label: 'Cancelada' },
];

// Fecha mínima: mañana
const minDate = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
};

export function CitaForm({ citaExistente }: CitaFormProps) {
  const navigate = useNavigate();
  const crearMutation = useCrearCita();
  const actualizarMutation = useActualizarCita();
  const isEditing = !!citaExistente;
  const isBusy = crearMutation.isPending || actualizarMutation.isPending;

  // ── Datos del formulario ─────────────────────────────────────────────────
  const [form, setForm] = useState({
    pacienteNombre: citaExistente?.pacienteNombre ?? '',
    pacienteDocumento: citaExistente?.pacienteDocumento ?? '',
    pacienteTelefono: citaExistente?.pacienteTelefono ?? '',
    fecha: citaExistente?.fecha ?? '',
    horaInicio: (citaExistente?.horaInicio ?? '').slice(0, 5),
    horaFin: (citaExistente?.horaFin ?? '').slice(0, 5),
    especialidadId: citaExistente?.especialidad.id ?? '',
    medicoId: citaExistente?.medico.id ?? '',
    sedeId: citaExistente?.sede.id ?? '',
    estado: (citaExistente?.estado ?? 'AGENDADA') as EstadoCita,
    notas: citaExistente?.notas ?? '',
  });

  const [errors, setErrors] = useState<FormErrors>({});

  // ── Catálogos ────────────────────────────────────────────────────────────
  const { especialidades, isLoading: loadingEsp } = useEspecialidades();
  // Médicos filtrados por especialidad seleccionada (client-side)
  const { medicos, isLoading: loadingMed } = useMedicos(form.especialidadId || undefined);
  // Médico actualmente seleccionado (para bloquear la sede)
  const selectedMedico = medicos.find((m) => m.id === form.medicoId) ?? null;

  // Sede bloqueada al médico elegido; si no hay médico, lista vacía
  const sedeOptions = selectedMedico
    ? [{ value: selectedMedico.sede.id, label: `${selectedMedico.sede.nombre} — ${selectedMedico.sede.ciudad}` }]
    : [];

  // Cuando cambia la especialidad, limpiar médico y sede
  const handleEspecialidadChange = (especialidadId: string) => {
    setForm((f) => ({ ...f, especialidadId, medicoId: '', sedeId: '' }));
  };

  // Cuando se selecciona un médico, auto-rellenar y bloquear sede
  const handleMedicoChange = (medicoId: string) => {
    const medico = medicos.find((m) => m.id === medicoId);
    setForm((f) => ({
      ...f,
      medicoId,
      sedeId: medico?.sede.id ?? '',
    }));
  };

  const update = (field: keyof typeof form, value: string) => {
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: '' }));
  };

  // ── Validación ───────────────────────────────────────────────────────────
  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!form.pacienteNombre.trim()) newErrors.pacienteNombre = 'Campo obligatorio';
    if (!form.pacienteDocumento.trim()) newErrors.pacienteDocumento = 'Campo obligatorio';
    if (!form.pacienteTelefono.trim()) newErrors.pacienteTelefono = 'Campo obligatorio';
    if (!form.fecha) newErrors.fecha = 'Selecciona una fecha';
    else if (form.fecha <= new Date().toISOString().split('T')[0])
      newErrors.fecha = 'La fecha debe ser futura';
    if (!form.horaInicio) newErrors.horaInicio = 'Campo obligatorio';
    if (!form.horaFin) newErrors.horaFin = 'Campo obligatorio';
    if (form.horaInicio && form.horaFin && form.horaInicio >= form.horaFin)
      newErrors.horaFin = 'Debe ser posterior a la hora de inicio';
    if (!form.especialidadId) newErrors.especialidadId = 'Selecciona una especialidad';
    if (!form.medicoId) newErrors.medicoId = 'Selecciona un médico';
    if (!form.sedeId) newErrors.sedeId = 'Selecciona una sede';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ── Submit ───────────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const payload: CreateCitaPayload = {
      pacienteNombre: form.pacienteNombre.trim(),
      pacienteDocumento: form.pacienteDocumento.trim(),
      pacienteTelefono: form.pacienteTelefono.trim(),
      fecha: form.fecha,
      horaInicio: form.horaInicio,
      horaFin: form.horaFin,
      medicoId: form.medicoId,
      especialidadId: form.especialidadId,
      sedeId: form.sedeId,
      estado: form.estado,
      notas: form.notas.trim() || undefined,
    };

    try {
      if (isEditing && citaExistente) {
        await actualizarMutation.mutateAsync({ id: citaExistente.id, payload });
      } else {
        await crearMutation.mutateAsync(payload);
      }
      navigate('/');
    } catch (err: unknown) {
      // Error de negocio del backend (400) → mostrar en el formulario
      const apiError = err as { response?: { data?: { message?: string | string[] } } };
      const msg = apiError.response?.data?.message;
      const text = Array.isArray(msg) ? msg.join(', ') : (msg ?? '');
      if (text) setErrors({ _global: text });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Error global del backend */}
      {errors._global && (
        <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
          <span className="mt-0.5">⚠️</span>
          <span>{errors._global}</span>
        </div>
      )}

      {/* ─── Datos del paciente ─── */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
        <div className="flex items-center gap-2.5 mb-5">
          <div className="w-8 h-8 bg-blue-50 rounded-xl flex items-center justify-center">
            <User size={16} className="text-primary-600" />
          </div>
          <h2 className="text-base font-semibold text-gray-800">Datos del Paciente</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-3">
            <Input
              label="Nombre completo"
              placeholder="Ej. María García López"
              value={form.pacienteNombre}
              onChange={(e) => update('pacienteNombre', e.target.value)}
              error={errors.pacienteNombre}
              required
            />
          </div>
          <Input
            label="Número de documento"
            placeholder="Ej. 1020304050"
            value={form.pacienteDocumento}
            onChange={(e) => update('pacienteDocumento', e.target.value)}
            error={errors.pacienteDocumento}
            required
          />
          <Input
            label="Teléfono"
            type="tel"
            placeholder="Ej. 3115556677"
            value={form.pacienteTelefono}
            onChange={(e) => update('pacienteTelefono', e.target.value)}
            error={errors.pacienteTelefono}
            required
          />
        </div>
      </section>

      {/* ─── Datos de la cita ─── */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
        <div className="flex items-center gap-2.5 mb-5">
          <div className="w-8 h-8 bg-emerald-50 rounded-xl flex items-center justify-center">
            <Calendar size={16} className="text-emerald-600" />
          </div>
          <h2 className="text-base font-semibold text-gray-800">Fecha y Horario</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label="Fecha de la cita"
            type="date"
            min={minDate()}
            value={form.fecha}
            onChange={(e) => update('fecha', e.target.value)}
            error={errors.fecha}
            required
          />
          <TimeSelect
            label="Hora inicio"
            value={form.horaInicio}
            onChange={(v) => update('horaInicio', v)}
            error={errors.horaInicio}
            min="06:00"
            max="21:45"
            step={15}
            required
          />
          <TimeSelect
            label="Hora fin"
            value={form.horaFin}
            onChange={(v) => update('horaFin', v)}
            error={errors.horaFin}
            min="06:15"
            max="22:00"
            step={15}
            required
          />
        </div>
      </section>

      {/* ─── Médico y sede ─── */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
        <div className="flex items-center gap-2.5 mb-5">
          <div className="w-8 h-8 bg-purple-50 rounded-xl flex items-center justify-center">
            <Stethoscope size={16} className="text-purple-600" />
          </div>
          <h2 className="text-base font-semibold text-gray-800">Especialidad y Médico</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Select
            label="Especialidad"
            options={especialidades.map((e) => ({ value: e.id, label: e.nombre }))}
            placeholder={loadingEsp ? 'Cargando...' : 'Selecciona especialidad'}
            value={form.especialidadId}
            onChange={(e) => handleEspecialidadChange(e.target.value)}
            error={errors.especialidadId}
            disabled={loadingEsp}
            required
          />

          <Select
            label="Médico"
            options={medicos.map((m) => ({
              value: m.id,
              label: `Dr. ${m.nombre} ${m.apellido}`,
            }))}
            placeholder={
              loadingMed
                ? 'Cargando médicos...'
                : !form.especialidadId
                ? 'Primero selecciona la especialidad'
                : medicos.length === 0
                ? 'Sin médicos disponibles para esta especialidad'
                : 'Selecciona un médico'
            }
            value={form.medicoId}
            onChange={(e) => handleMedicoChange(e.target.value)}
            error={errors.medicoId}
            disabled={loadingMed}
            required
          />

          <Select
            label="Sede"
            options={sedeOptions}
            placeholder={!form.medicoId ? 'Se asigna al elegir médico' : ''}
            value={form.sedeId}
            onChange={(e) => update('sedeId', e.target.value)}
            error={errors.sedeId}
            disabled={!selectedMedico}
            required
          />
        </div>
      </section>

      {/* ─── Estado y notas ─── */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-card p-6">
        <div className="flex items-center gap-2.5 mb-5">
          <div className="w-8 h-8 bg-amber-50 rounded-xl flex items-center justify-center">
            <AlignLeft size={16} className="text-amber-600" />
          </div>
          <h2 className="text-base font-semibold text-gray-800">Información Adicional</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {isEditing && (
            <Select
              label="Estado de la cita"
              options={estadoOptions}
              value={form.estado}
              onChange={(e) => update('estado', e.target.value)}
              required
            />
          )}
          <div className={isEditing ? 'sm:col-span-2' : 'sm:col-span-3'}>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Notas clínicas
            </label>
            <textarea
              rows={3}
              placeholder="Observaciones, motivo de consulta, medicamentos actuales..."
              value={form.notas}
              onChange={(e) => update('notas', e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors hover:border-gray-300 resize-none"
            />
          </div>
        </div>
      </section>

      {/* ─── Acciones ─── */}
      <div className="flex items-center justify-end gap-3 pb-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => navigate('/')}
          disabled={isBusy}
        >
          Cancelar
        </Button>
        <Button type="submit" loading={isBusy} size="lg">
          {isEditing ? '💾 Guardar cambios' : '📅 Agendar cita'}
        </Button>
      </div>
    </form>
  );
}
