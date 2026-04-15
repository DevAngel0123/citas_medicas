import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Medico } from './entities/medico.entity';
import { CreateMedicoDto } from './dto/create-medico.dto';
import { UpdateMedicoDto } from './dto/update-medico.dto';
import { EspecialidadesService } from '../especialidades/especialidades.service';
import { SedesService } from '../sedes/sedes.service';
import { PaginationDto } from '../common/dto/pagination.dto';
import { PaginatedResult } from '../common/interfaces/paginated-result.interface';

@Injectable()
export class MedicosService {
  constructor(
    @InjectRepository(Medico)
    private readonly medicoRepository: Repository<Medico>,
    private readonly especialidadesService: EspecialidadesService,
    private readonly sedesService: SedesService,
  ) {}

  async create(dto: CreateMedicoDto): Promise<Medico> {
    const { especialidadId, sedeId, ...medicoData } = dto;

    const especialidad = await this.especialidadesService.findOne(especialidadId);
    const sede = await this.sedesService.findOne(sedeId);

    if (!especialidad.activo) {
      throw new BadRequestException('La especialidad seleccionada no está activa');
    }

    if (!sede.activo) {
      throw new BadRequestException('La sede seleccionada no está activa');
    }

    const medico = this.medicoRepository.create({
      ...medicoData,
      especialidad,
      sede,
    });

    return this.medicoRepository.save(medico);
  }

  async findAll(pagination: PaginationDto): Promise<PaginatedResult<Medico>> {
    const { page = 1, limit = 10 } = pagination;
    const skip = (page - 1) * limit;

    const [data, total] = await this.medicoRepository.findAndCount({
      relations: ['especialidad', 'sede'],
      order: { apellido: 'ASC', nombre: 'ASC' },
      skip,
      take: limit,
    });

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string): Promise<Medico> {
    const medico = await this.medicoRepository.findOne({
      where: { id },
      relations: ['especialidad', 'sede'],
    });

    if (!medico) {
      throw new NotFoundException(`Médico con id "${id}" no encontrado`);
    }

    return medico;
  }

  async update(id: string, dto: UpdateMedicoDto): Promise<Medico> {
    const medico = await this.findOne(id);
    const { especialidadId, sedeId, ...medicoData } = dto;

    if (especialidadId) {
      const especialidad = await this.especialidadesService.findOne(especialidadId);
      if (!especialidad.activo) {
        throw new BadRequestException('La especialidad seleccionada no está activa');
      }
      medico.especialidad = especialidad;
    }

    if (sedeId) {
      const sede = await this.sedesService.findOne(sedeId);
      if (!sede.activo) {
        throw new BadRequestException('La sede seleccionada no está activa');
      }
      medico.sede = sede;
    }

    Object.assign(medico, medicoData);
    return this.medicoRepository.save(medico);
  }

  async remove(id: string): Promise<void> {
    const medico = await this.findOne(id);
    await this.medicoRepository.remove(medico);
  }
}
