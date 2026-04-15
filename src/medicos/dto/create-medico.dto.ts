import {
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class CreateMedicoDto {
  @IsString()
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  @MaxLength(100)
  nombre: string;

  @IsString()
  @IsNotEmpty({ message: 'El apellido es obligatorio' })
  @MaxLength(100)
  apellido: string;

  @IsEmail({}, { message: 'El email debe tener un formato válido' })
  @IsNotEmpty({ message: 'El email es obligatorio' })
  @MaxLength(150)
  email: string;

  @IsString()
  @IsNotEmpty({ message: 'El teléfono es obligatorio' })
  @MaxLength(20)
  telefono: string;

  @IsString()
  @IsNotEmpty({ message: 'El registro médico es obligatorio' })
  @MaxLength(50)
  registroMedico: string;

  @IsUUID('4', { message: 'El id de especialidad debe ser un UUID válido' })
  @IsNotEmpty({ message: 'La especialidad es obligatoria' })
  especialidadId: string;

  @IsUUID('4', { message: 'El id de sede debe ser un UUID válido' })
  @IsNotEmpty({ message: 'La sede es obligatoria' })
  sedeId: string;

  @IsBoolean()
  @IsOptional()
  activo?: boolean;
}
