import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Especialidad } from './entities/especialidad.entity';
import { CreateEspecialidadDto } from './dto/create-especialidad.dto';
import { UpdateEspecialidadDto } from './dto/update-especialidad.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { PaginatedResult } from '../common/interfaces/paginated-result.interface';

@Injectable()
export class EspecialidadesService {
  constructor(
    @InjectRepository(Especialidad)
    private readonly especialidadRepository: Repository<Especialidad>,
  ) {}

  async create(dto: CreateEspecialidadDto): Promise<Especialidad> {
    const especialidad = this.especialidadRepository.create(dto);
    return this.especialidadRepository.save(especialidad);
  }

  async findAll(pagination: PaginationDto): Promise<PaginatedResult<Especialidad>> {
    const { page = 1, limit = 10 } = pagination;
    const skip = (page - 1) * limit;

    const [data, total] = await this.especialidadRepository.findAndCount({
      order: { nombre: 'ASC' },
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

  async findOne(id: string): Promise<Especialidad> {
    const especialidad = await this.especialidadRepository.findOne({ where: { id } });

    if (!especialidad) {
      throw new NotFoundException(`Especialidad con id "${id}" no encontrada`);
    }

    return especialidad;
  }

  async update(id: string, dto: UpdateEspecialidadDto): Promise<Especialidad> {
    const especialidad = await this.findOne(id);
    Object.assign(especialidad, dto);
    return this.especialidadRepository.save(especialidad);
  }

  async remove(id: string): Promise<void> {
    const especialidad = await this.findOne(id);
    await this.especialidadRepository.remove(especialidad);
  }
}
