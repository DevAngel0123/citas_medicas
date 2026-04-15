import { useQuery } from '@tanstack/react-query';
import { sedesService } from '../services/sedes.service';
import type { Sede } from '../types';

export function useSedes() {
  const query = useQuery({
    queryKey: ['sedes'],
    queryFn: () => sedesService.getAll(),
    staleTime: 5 * 60 * 1000,
  });

  const sedes: Sede[] = query.data?.data.filter((s) => s.activo) ?? [];

  return { ...query, sedes };
}
