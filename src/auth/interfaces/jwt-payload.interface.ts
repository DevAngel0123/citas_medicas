import { Rol } from '../../usuarios/entities/usuario.entity';

export interface JwtPayload {
  sub: string;  // userId
  email: string;
  rol: Rol;
}
