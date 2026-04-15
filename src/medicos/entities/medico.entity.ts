import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Especialidad } from '../../especialidades/entities/especialidad.entity';
import { Sede } from '../../sedes/entities/sede.entity';

@Entity('medicos')
export class Medico {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  nombre: string;

  @Column({ length: 100 })
  apellido: string;

  @Column({ length: 150, unique: true })
  email: string;

  @Column({ length: 20 })
  telefono: string;

  @Column({ length: 50, unique: true })
  registroMedico: string;

  @Column({ default: true })
  activo: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Especialidad, { eager: true, nullable: false })
  @JoinColumn({ name: 'especialidad_id' })
  especialidad: Especialidad;

  @ManyToOne(() => Sede, { eager: true, nullable: false })
  @JoinColumn({ name: 'sede_id' })
  sede: Sede;

  @OneToMany('Cita', 'medico')
  citas: unknown[];
}
