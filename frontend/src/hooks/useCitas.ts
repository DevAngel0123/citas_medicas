import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { citasService } from '../services/citas.service';
import type { CreateCitaPayload, UpdateCitaPayload } from '../types';

const QUERY_KEY = ['citas'];

export function useCitas(page = 1, limit = 50) {
  return useQuery({
    queryKey: [...QUERY_KEY, page, limit],
    queryFn: () => citasService.getAll(page, limit),
  });
}

export function useCita(id: string) {
  return useQuery({
    queryKey: [...QUERY_KEY, id],
    queryFn: () => citasService.getOne(id),
    enabled: !!id,
  });
}

export function useCrearCita() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateCitaPayload) => citasService.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success('Cita agendada correctamente');
    },
    onError: (error: { response?: { data?: { message?: string | string[] } } }) => {
      const msg = error.response?.data?.message;
      const text = Array.isArray(msg) ? msg[0] : (msg ?? 'Error al crear la cita');
      toast.error(text);
    },
  });
}

export function useActualizarCita() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateCitaPayload }) =>
      citasService.update(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success('Cita actualizada correctamente');
    },
    onError: (error: { response?: { data?: { message?: string | string[] } } }) => {
      const msg = error.response?.data?.message;
      const text = Array.isArray(msg) ? msg[0] : (msg ?? 'Error al actualizar la cita');
      toast.error(text);
    },
  });
}

export function useEliminarCita() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => citasService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success('Cita eliminada');
    },
  });
}
