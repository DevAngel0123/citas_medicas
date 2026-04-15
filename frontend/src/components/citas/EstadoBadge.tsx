import type { EstadoCita } from '../../types';

const config: Record<EstadoCita, { label: string; className: string }> = {
  AGENDADA: {
    label: 'Agendada',
    className: 'bg-blue-50 text-blue-700 ring-blue-200',
  },
  COMPLETADA: {
    label: 'Completada',
    className: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  },
  CANCELADA: {
    label: 'Cancelada',
    className: 'bg-red-50 text-red-600 ring-red-200',
  },
};

interface EstadoBadgeProps {
  estado: EstadoCita;
}

export function EstadoBadge({ estado }: EstadoBadgeProps) {
  const { label, className } = config[estado];
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ring-1 ${className}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 opacity-70" />
      {label}
    </span>
  );
}
