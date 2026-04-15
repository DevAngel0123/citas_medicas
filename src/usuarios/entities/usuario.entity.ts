import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum Rol {
  ADMIN = 'ADMIN',
  USER  = 'USER',
}

@Entity('usuarios')
export class Usuario {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  nombre: string;

  @Column({ length: 150, unique: true })
  email: string;

  @Column()
  password: string;

  @Column({ length: 20, comment: 'Número WhatsApp con código de país, ej: 573001234567' })
  telefono: string;

  @Column({ type: 'enum', enum: Rol, default: Rol.USER })
  rol: Rol;

  @Column({ default: true })
  activo: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relación inversa con citas (no eager para no cargar siempre)
  @OneToMany('Cita', 'usuario')
  citas: unknown[];
}
