import { useQuery } from '@tanstack/react-query';
import { especialidadesService } from '../services/especialidades.service';
import type { Especialidad } from '../types';

export function useEspecialidades() {
  const query = useQuery({
    queryKey: ['especialidades'],
    queryFn: () => especialidadesService.getAll(),
    staleTime: 5 * 60 * 1000, // 5 min — los catálogos cambian poco
  });

  const especialidades: Especialidad[] =
    query.data?.data.filter((e) => e.activo) ?? [];

  return { ...query, especialidades };
}
