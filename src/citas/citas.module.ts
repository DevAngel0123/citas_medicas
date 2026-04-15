import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Cita } from './entities/cita.entity';
import { CitasController } from './citas.controller';
import { CitasService } from './citas.service';
import { MedicosModule } from '../medicos/medicos.module';
import { EspecialidadesModule } from '../especialidades/especialidades.module';
import { SedesModule } from '../sedes/sedes.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Cita]),
    MedicosModule,
    EspecialidadesModule,
    SedesModule,
    AuthModule,
  ],
  controllers: [CitasController],
  providers: [CitasService],
})
export class CitasModule {}
