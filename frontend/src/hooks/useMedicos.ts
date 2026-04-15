import { useQuery } from '@tanstack/react-query';
import { medicosService } from '../services/medicos.service';
import type { Medico } from '../types';

export function useMedicos(especialidadId?: string) {
  // Fetch all medicos once (key without especialidadId) so all specialties share the same cache
  const query = useQuery({
    queryKey: ['medicos'],
    queryFn: () => medicosService.getAll(1, 100),
    staleTime: 5 * 60 * 1000,
  });

  const medicos: Medico[] = (query.data?.data ?? []).filter((m) => {
    if (!m.activo) return false;
    if (especialidadId) return m.especialidad.id === especialidadId;
    return true;
  });

  return { ...query, medicos };
}
