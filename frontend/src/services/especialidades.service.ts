import api from '../lib/axios';
import type { Especialidad, PaginatedResult } from '../types';

export const especialidadesService = {
  getAll: async (page = 1, limit = 100): Promise<PaginatedResult<Especialidad>> => {
    const { data } = await api.get('/especialidades', { params: { page, limit } });
    return data;
  },

  getOne: async (id: string): Promise<Especialidad> => {
    const { data } = await api.get(`/especialidades/${id}`);
    return data;
  },
};
