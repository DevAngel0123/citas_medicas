import { Clock } from 'lucide-react';
import clsx from 'clsx';

interface TimeSelectProps {
  label?: string;
  value: string;          // "HH:MM" en 24h
  onChange: (v: string) => void;
  error?: string;
  required?: boolean;
  /** Hora mínima en formato "HH:MM" (inclusive) */
  min?: string;
  /** Hora máxima en formato "HH:MM" (inclusive) */
  max?: string;
  /** Intervalo de minutos (por defecto 15) */
  step?: number;
}

// Genera array de números con padding
function range(from: number, to: number) {
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}

function pad(n: number) {
  return String(n).padStart(2, '0');
}

export function TimeSelect({
  label,
  value,
  onChange,
  error,
  required,
  min = '06:00',
  max = '22:00',
  step = 15,
}: TimeSelectProps) {
  const [hStr, mStr] = value ? value.split(':') : ['', ''];
  const currentHour   = hStr ? parseInt(hStr, 10) : NaN;
  const currentMinute = mStr ? parseInt(mStr, 10) : NaN;

  const [minH, minM] = min.split(':').map(Number);
  const [maxH, maxM] = max.split(':').map(Number);

  const hours = range(minH, maxH).filter((h) => {
    // si hay hora actual seleccionada, revisar si aún quedan minutos válidos
    return true;
  });

  const minutes = range(0, 59)
    .filter((m) => m % step === 0)
    .filter((m) => {
      if (isNaN(currentHour)) return true;
      if (currentHour === minH && m < minM) return false;
      if (currentHour === maxH && m > maxM) return false;
      return true;
    });

  const handleHour = (h: string) => {
    const newH = parseInt(h, 10);
    // Mantener minuto si es válido; si no, usar el primer minuto válido
    let newM = isNaN(currentMinute) ? 0 : currentMinute;
    if (newH === minH && newM < minM) newM = minM - (minM % step) + (minM % step > 0 ? step : 0);
    if (newH === maxH && newM > maxM) newM = maxM - (maxM % step);
    onChange(`${pad(newH)}:${pad(newM)}`);
  };

  const handleMinute = (m: string) => {
    const h = isNaN(currentHour) ? minH : currentHour;
    onChange(`${pad(h)}:${pad(parseInt(m, 10))}`);
  };

  const selectClass = (hasValue: boolean) =>
    clsx(
      'h-full bg-transparent text-sm font-medium appearance-none cursor-pointer',
      'focus:outline-none text-center',
      hasValue ? 'text-gray-900' : 'text-gray-400',
    );

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-sm font-medium text-gray-700">
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}

      <div
        className={clsx(
          'flex items-center gap-1 rounded-xl border px-3 py-2.5',
          'focus-within:ring-2 focus-within:ring-primary-500 focus-within:border-primary-500',
          'transition-colors hover:border-gray-300',
          error
            ? 'border-red-400 bg-red-50'
            : 'border-gray-200 bg-white',
        )}
      >
        <Clock size={15} className="text-gray-400 flex-shrink-0 mr-1" />

        {/* Horas */}
        <select
          value={isNaN(currentHour) ? '' : pad(currentHour)}
          onChange={(e) => handleHour(e.target.value)}
          className={selectClass(!isNaN(currentHour))}
        >
          <option value="" disabled>HH</option>
          {hours.map((h) => (
            <option key={h} value={pad(h)}>
              {pad(h)}
            </option>
          ))}
        </select>

        <span className="text-gray-400 font-bold text-sm select-none">:</span>

        {/* Minutos */}
        <select
          value={isNaN(currentMinute) ? '' : pad(currentMinute)}
          onChange={(e) => handleMinute(e.target.value)}
          disabled={isNaN(currentHour)}
          className={clsx(selectClass(!isNaN(currentMinute)), isNaN(currentHour) && 'opacity-40')}
        >
          <option value="" disabled>MM</option>
          {minutes.map((m) => (
            <option key={m} value={pad(m)}>
              {pad(m)}
            </option>
          ))}
        </select>

        {/* Indicador AM/PM visual (solo muestra, sin lógica — el backend maneja 24h) */}
        {!isNaN(currentHour) && (
          <span className="ml-1 text-[11px] font-semibold text-gray-400 select-none w-7 text-right">
            {currentHour < 12 ? 'AM' : 'PM'}
          </span>
        )}
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
