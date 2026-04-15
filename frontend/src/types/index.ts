// ─── Auth ─────────────────────────────────────────────────────────────────────

export type Rol = 'ADMIN' | 'USER';

export interface AuthUser {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  rol: Rol;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  access_token: string;
  usuario: AuthUser;
}

// ─── Enums ────────────────────────────────────────────────────────────────────

export type EstadoCita = 'AGENDADA' | 'CANCELADA' | 'COMPLETADA';

// ─── Entidades ────────────────────────────────────────────────────────────────

export interface Especialidad {
  id: string;
  nombre: string;
  descripcion: string | null;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Sede {
  id: string;
  nombre: string;
  direccion: string;
  ciudad: string;
  telefono: string;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Medico {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
  registroMedico: string;
  activo: boolean;
  especialidad: Especialidad;
  sede: Sede;
  createdAt: string;
  updatedAt: string;
}

export interface Cita {
  id: string;
  pacienteNombre: string;
  pacienteDocumento: string;
  pacienteTelefono: string;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  estado: EstadoCita;
  notas: string | null;
  medico: Medico;
  especialidad: Especialidad;
  sede: Sede;
  createdAt: string;
  updatedAt: string;
}

// ─── Paginación ───────────────────────────────────────────────────────────────

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: PaginationMeta;
}

// ─── DTOs para formularios ────────────────────────────────────────────────────

export interface CreateCitaPayload {
  pacienteNombre: string;
  pacienteDocumento: string;
  pacienteTelefono: string;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  medicoId: string;
  especialidadId: string;
  sedeId: string;
  notas?: string;
  estado?: EstadoCita;
}

export type UpdateCitaPayload = Partial<CreateCitaPayload>;

// ─── Filtros del dashboard ────────────────────────────────────────────────────

export interface CitaFilters {
  search: string;
  estado: EstadoCita | '';
  medicoId: string;
  especialidadId: string;
  fecha: string;
}
