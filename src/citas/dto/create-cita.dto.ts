import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
} from 'class-validator';
import { EstadoCita } from '../enums/estado-cita.enum';

export class CreateCitaDto {
  @IsString()
  @IsNotEmpty({ message: 'El nombre del paciente es obligatorio' })
  @MaxLength(150)
  pacienteNombre: string;

  @IsString()
  @IsNotEmpty({ message: 'El documento del paciente es obligatorio' })
  @MaxLength(20)
  pacienteDocumento: string;

  @IsString()
  @IsNotEmpty({ message: 'El teléfono del paciente es obligatorio' })
  @MaxLength(20)
  pacienteTelefono: string;

  @IsDateString({}, { message: 'La fecha debe tener formato YYYY-MM-DD' })
  @IsNotEmpty({ message: 'La fecha es obligatoria' })
  fecha: string;

  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/, {
    message: 'La hora de inicio debe tener formato HH:MM (24h)',
  })
  @IsNotEmpty({ message: 'La hora de inicio es obligatoria' })
  horaInicio: string;

  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/, {
    message: 'La hora de fin debe tener formato HH:MM (24h)',
  })
  @IsNotEmpty({ message: 'La hora de fin es obligatoria' })
  horaFin: string;

  @IsEnum(EstadoCita, {
    message: `El estado debe ser uno de: ${Object.values(EstadoCita).join(', ')}`,
  })
  @IsOptional()
  estado?: EstadoCita;

  @IsUUID('4', { message: 'El id del médico debe ser un UUID válido' })
  @IsNotEmpty({ message: 'El médico es obligatorio' })
  medicoId: string;

  @IsUUID('4', { message: 'El id de especialidad debe ser un UUID válido' })
  @IsNotEmpty({ message: 'La especialidad es obligatoria' })
  especialidadId: string;

  @IsUUID('4', { message: 'El id de sede debe ser un UUID válido' })
  @IsNotEmpty({ message: 'La sede es obligatoria' })
  sedeId: string;

  @IsString()
  @IsOptional()
  notas?: string;
}
