import api from '../lib/axios';
import type {
  Cita,
  PaginatedResult,
  CreateCitaPayload,
  UpdateCitaPayload,
} from '../types';

export const citasService = {
  getAll: async (page = 1, limit = 50): Promise<PaginatedResult<Cita>> => {
    const { data } = await api.get('/citas', { params: { page, limit } });
    return data;
  },

  getOne: async (id: string): Promise<Cita> => {
    const { data } = await api.get(`/citas/${id}`);
    return data;
  },

  create: async (payload: CreateCitaPayload): Promise<Cita> => {
    const { data } = await api.post('/citas', payload);
    return data;
  },

  update: async (id: string, payload: UpdateCitaPayload): Promise<Cita> => {
    const { data } = await api.patch(`/citas/${id}`, payload);
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await api.delete(`/citas/${id}`);
  },
};
