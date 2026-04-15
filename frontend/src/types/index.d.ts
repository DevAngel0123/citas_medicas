export type EstadoCita = 'AGENDADA' | 'CANCELADA' | 'COMPLETADA';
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
export interface CitaFilters {
    search: string;
    estado: EstadoCita | '';
    medicoId: string;
    especialidadId: string;
    fecha: string;
}
