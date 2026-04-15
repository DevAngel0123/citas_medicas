import api from '../lib/axios';
import type { Medico, PaginatedResult } from '../types';

export const medicosService = {
  getAll: async (page = 1, limit = 100): Promise<PaginatedResult<Medico>> => {
    const { data } = await api.get('/medicos', { params: { page, limit } });
    return data;
  },

  getOne: async (id: string): Promise<Medico> => {
    const { data } = await api.get(`/medicos/${id}`);
    return data;
  },
};
