import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { EstadoCita } from '../enums/estado-cita.enum';
import { Medico } from '../../medicos/entities/medico.entity';
import { Especialidad } from '../../especialidades/entities/especialidad.entity';
import { Sede } from '../../sedes/entities/sede.entity';
import { Usuario } from '../../usuarios/entities/usuario.entity';

@Entity('citas')
export class Cita {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 150 })
  pacienteNombre: string;

  @Column({ length: 20 })
  pacienteDocumento: string;

  @Column({ length: 20 })
  pacienteTelefono: string;

  @Column({ type: 'date' })
  fecha: string;

  @Column({ type: 'time' })
  horaInicio: string;

  @Column({ type: 'time' })
  horaFin: string;

  @Column({
    type: 'enum',
    enum: EstadoCita,
    default: EstadoCita.AGENDADA,
  })
  estado: EstadoCita;

  @Column({ type: 'text', nullable: true })
  notas: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Medico, { eager: true, nullable: false })
  @JoinColumn({ name: 'medico_id' })
  medico: Medico;

  @ManyToOne(() => Especialidad, { eager: true, nullable: false })
  @JoinColumn({ name: 'especialidad_id' })
  especialidad: Especialidad;

  @ManyToOne(() => Sede, { eager: true, nullable: false })
  @JoinColumn({ name: 'sede_id' })
  sede: Sede;

  @ManyToOne(() => Usuario, { nullable: true, eager: false, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'usuario_id' })
  usuario: Usuario | null;
}
