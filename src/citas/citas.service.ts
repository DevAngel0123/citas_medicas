import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cita } from './entities/cita.entity';
import { CreateCitaDto } from './dto/create-cita.dto';
import { UpdateCitaDto } from './dto/update-cita.dto';
import { MedicosService } from '../medicos/medicos.service';
import { EspecialidadesService } from '../especialidades/especialidades.service';
import { SedesService } from '../sedes/sedes.service';
import { EstadoCita } from './enums/estado-cita.enum';
import { PaginationDto } from '../common/dto/pagination.dto';
import { PaginatedResult } from '../common/interfaces/paginated-result.interface';
import { Usuario, Rol } from '../usuarios/entities/usuario.entity';

@Injectable()
export class CitasService {
  constructor(
    @InjectRepository(Cita)
    private readonly citaRepository: Repository<Cita>,
    private readonly medicosService: MedicosService,
    private readonly especialidadesService: EspecialidadesService,
    private readonly sedesService: SedesService,
  ) {}

  async create(dto: CreateCitaDto, usuario: Usuario): Promise<Cita> {
    const { medicoId, especialidadId, sedeId, ...citaData } = dto;

    // 1. Validar que la fecha sea futura
    this.validarFechaFutura(dto.fecha);

    // 2. Validar rango de horas
    this.validarRangoHoras(dto.horaInicio, dto.horaFin);

    // 3. Cargar entidades relacionadas
    const medico = await this.medicosService.findOne(medicoId);
    const especialidad = await this.especialidadesService.findOne(especialidadId);
    const sede = await this.sedesService.findOne(sedeId);

    // 4. Validar que el médico pertenezca a la especialidad y sede indicadas
    this.validarMedicoEspecialidadYSede(medico, especialidadId, sedeId);

    // 5. Validar que no haya solapamiento de citas para este médico
    await this.validarSolapamiento(medicoId, dto.fecha, dto.horaInicio, dto.horaFin);

    const cita = this.citaRepository.create({
      ...citaData,
      estado: dto.estado ?? EstadoCita.AGENDADA,
      medico,
      especialidad,
      sede,
      usuario,
    });

    return this.citaRepository.save(cita);
  }

  async findAll(pagination: PaginationDto, usuario: Usuario): Promise<PaginatedResult<Cita>> {
    const { page = 1, limit = 10 } = pagination;
    const skip = (page - 1) * limit;

    const qb = this.citaRepository
      .createQueryBuilder('cita')
      .leftJoinAndSelect('cita.medico', 'medico')
      .leftJoinAndSelect('cita.especialidad', 'especialidad')
      .leftJoinAndSelect('cita.sede', 'sede')
      .leftJoinAndSelect('medico.especialidad', 'medicoEspecialidad')
      .leftJoinAndSelect('medico.sede', 'medicoSede')
      .orderBy('cita.fecha', 'ASC')
      .addOrderBy('cita.horaInicio', 'ASC')
      .skip(skip)
      .take(limit);

    // USER sólo ve sus propias citas; ADMIN las ve todas
    if (usuario.rol !== Rol.ADMIN) {
      qb.where('cita.usuario_id = :uid', { uid: usuario.id });
    }

    const [data, total] = await qb.getManyAndCount();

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

  async findOne(id: string, usuario?: Usuario): Promise<Cita> {
    const cita = await this.citaRepository.findOne({
      where: { id },
      relations: ['medico', 'especialidad', 'sede', 'usuario'],
    });

    if (!cita) {
      throw new NotFoundException(`Cita con id "${id}" no encontrada`);
    }

    if (usuario && usuario.rol !== Rol.ADMIN && cita.usuario?.id !== usuario.id) {
      throw new ForbiddenException('No tienes permiso para ver esta cita');
    }

    return cita;
  }

  async update(id: string, dto: UpdateCitaDto, usuario: Usuario): Promise<Cita> {
    const cita = await this.findOne(id, usuario);

    // No se puede modificar una cita cancelada o completada
    if (cita.estado !== EstadoCita.AGENDADA) {
      throw new BadRequestException(
        `No se puede modificar una cita en estado "${cita.estado}"`,
      );
    }

    const { medicoId, especialidadId, sedeId, ...citaData } = dto;

    // Determinar los valores efectivos para validaciones
    const fechaEfectiva = dto.fecha ?? cita.fecha;
    const horaInicioEfectiva = dto.horaInicio ?? cita.horaInicio;
    const horaFinEfectiva = dto.horaFin ?? cita.horaFin;
    const medicoIdEfectivo = medicoId ?? cita.medico.id;

    if (dto.fecha) {
      this.validarFechaFutura(dto.fecha);
    }

    this.validarRangoHoras(horaInicioEfectiva, horaFinEfectiva);

    // Si se actualiza alguna relación, recargarla y revalidar
    if (medicoId) {
      const medico = await this.medicosService.findOne(medicoId);
      const especialidadIdEfectiva = especialidadId ?? cita.especialidad.id;
      const sedeIdEfectiva = sedeId ?? cita.sede.id;
      this.validarMedicoEspecialidadYSede(medico, especialidadIdEfectiva, sedeIdEfectiva);
      cita.medico = medico;
    }

    if (especialidadId) {
      cita.especialidad = await this.especialidadesService.findOne(especialidadId);
    }

    if (sedeId) {
      cita.sede = await this.sedesService.findOne(sedeId);
    }

    // Validar solapamiento excluyendo la cita actual
    await this.validarSolapamiento(
      medicoIdEfectivo,
      fechaEfectiva,
      horaInicioEfectiva,
      horaFinEfectiva,
      id,
    );

    Object.assign(cita, citaData);
    if (dto.fecha) cita.fecha = dto.fecha;
    if (dto.horaInicio) cita.horaInicio = dto.horaInicio;
    if (dto.horaFin) cita.horaFin = dto.horaFin;

    return this.citaRepository.save(cita);
  }

  async remove(id: string, usuario: Usuario): Promise<void> {
    const cita = await this.findOne(id, usuario);
    await this.citaRepository.remove(cita);
  }

  // ─── Validaciones de negocio ───────────────────────────────────────────────

  private validarFechaFutura(fecha: string): void {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fechaCita = new Date(fecha);

    if (fechaCita <= hoy) {
      throw new BadRequestException('Solo se pueden agendar citas en fechas futuras');
    }
  }

  private validarRangoHoras(horaInicio: string, horaFin: string): void {
    if (horaInicio >= horaFin) {
      throw new BadRequestException(
        'La hora de inicio debe ser anterior a la hora de fin',
      );
    }
  }

  private validarMedicoEspecialidadYSede(
    medico: { id: string; especialidad: { id: string }; sede: { id: string } },
    especialidadId: string,
    sedeId: string,
  ): void {
    if (medico.especialidad.id !== especialidadId) {
      throw new BadRequestException(
        'El médico no pertenece a la especialidad seleccionada',
      );
    }

    if (medico.sede.id !== sedeId) {
      throw new BadRequestException(
        'El médico no pertenece a la sede seleccionada',
      );
    }
  }

  private async validarSolapamiento(
    medicoId: string,
    fecha: string,
    horaInicio: string,
    horaFin: string,
    excluirCitaId?: string,
  ): Promise<void> {
    // Busca citas del mismo médico en la misma fecha que se solapen con el rango horario
    const qb = this.citaRepository
      .createQueryBuilder('cita')
      .innerJoin('cita.medico', 'medico')
      .where('medico.id = :medicoId', { medicoId })
      .andWhere('cita.fecha = :fecha', { fecha })
      .andWhere('cita.estado = :estado', { estado: EstadoCita.AGENDADA })
      // Solapamiento: inicio < horaFin AND fin > horaInicio
      .andWhere('cita.horaInicio < :horaFin', { horaFin })
      .andWhere('cita.horaFin > :horaInicio', { horaInicio });

    if (excluirCitaId) {
      qb.andWhere('cita.id != :excluirCitaId', { excluirCitaId });
    }

    const solapada = await qb.getOne();

    if (solapada) {
      throw new BadRequestException(
        `El médico ya tiene una cita agendada de ${solapada.horaInicio} a ${solapada.horaFin} en esa fecha`,
      );
    }
  }
}
