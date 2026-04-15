import axios from 'axios';
import toast from 'react-hot-toast';

const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10_000,
});

// Adjuntar token JWT a cada petición
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('medicitas_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Manejo global de errores
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // 401 → token expirado o inválido → limpiar sesión y redirigir
    if (error.response?.status === 401) {
      const isAuthEndpoint =
        error.config?.url?.includes('/auth/login') ||
        error.config?.url?.includes('/auth/register');

      if (!isAuthEndpoint) {
        localStorage.removeItem('medicitas_token');
        localStorage.removeItem('medicitas_user');
        window.location.href = '/login';
        return Promise.reject(error);
      }
    }

    const message: string =
      error.response?.data?.message ??
      (Array.isArray(error.response?.data?.message)
        ? error.response.data.message[0]
        : null) ??
      'Ocurrió un error inesperado';

    // Los errores de validación (400) y auth (401) los manejamos en los formularios
    if (error.response?.status !== 400 && error.response?.status !== 401) {
      toast.error(message);
    }

    return Promise.reject(error);
  },
);

export default api;
