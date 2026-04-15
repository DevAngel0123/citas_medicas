import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Medico } from './entities/medico.entity';
import { MedicosController } from './medicos.controller';
import { MedicosService } from './medicos.service';
import { EspecialidadesModule } from '../especialidades/especialidades.module';
import { SedesModule } from '../sedes/sedes.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Medico]),
    EspecialidadesModule,
    SedesModule,
  ],
  controllers: [MedicosController],
  providers: [MedicosService],
  exports: [MedicosService, TypeOrmModule],
})
export class MedicosModule {}
