import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Usuario, Rol } from '../usuarios/entities/usuario.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto): Promise<{ access_token: string; usuario: Partial<Usuario> }> {
    const existe = await this.usuarioRepository.findOne({ where: { email: dto.email } });
    if (existe) {
      throw new ConflictException('Ya existe un usuario con ese email');
    }

    const hashed = await bcrypt.hash(dto.password, 10);
    const usuario = this.usuarioRepository.create({
      ...dto,
      password: hashed,
      rol: dto.rol ?? Rol.USER,
    });

    await this.usuarioRepository.save(usuario);
    return this.buildResponse(usuario);
  }

  async login(dto: LoginDto): Promise<{ access_token: string; usuario: Partial<Usuario> }> {
    const usuario = await this.usuarioRepository.findOne({ where: { email: dto.email } });

    if (!usuario || !usuario.activo) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const passwordValido = await bcrypt.compare(dto.password, usuario.password);
    if (!passwordValido) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    return this.buildResponse(usuario);
  }

  me(usuario: Usuario): Partial<Usuario> {
    return this.sanitize(usuario);
  }

  private buildResponse(usuario: Usuario): { access_token: string; usuario: Partial<Usuario> } {
    const payload: JwtPayload = {
      sub: usuario.id,
      email: usuario.email,
      rol: usuario.rol,
    };

    return {
      access_token: this.jwtService.sign(payload),
      usuario: this.sanitize(usuario),
    };
  }

  private sanitize(u: Usuario): Partial<Usuario> {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...safe } = u;
    return safe;
  }
}
