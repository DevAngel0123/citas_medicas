import api from '../lib/axios';
import type { Sede, PaginatedResult } from '../types';

export const sedesService = {
  getAll: async (page = 1, limit = 100): Promise<PaginatedResult<Sede>> => {
    const { data } = await api.get('/sedes', { params: { page, limit } });
    return data;
  },

  getOne: async (id: string): Promise<Sede> => {
    const { data } = await api.get(`/sedes/${id}`);
    return data;
  },
};
