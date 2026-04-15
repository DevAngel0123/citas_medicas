/**
 * Seed: puebla la base de datos con especialidades, sedes y médicos de ejemplo.
 * Ejecutar: npm run seed
 */

import 'reflect-metadata';
import * as dotenv from 'dotenv';
import * as bcrypt from 'bcrypt';
import { DataSource } from 'typeorm';
import { Especialidad } from '../especialidades/entities/especialidad.entity';
import { Sede } from '../sedes/entities/sede.entity';
import { Medico } from '../medicos/entities/medico.entity';
import { Cita } from '../citas/entities/cita.entity';
import { Usuario, Rol } from '../usuarios/entities/usuario.entity';

dotenv.config();

// ─── Conexión directa (sin NestJS) ───────────────────────────────────────────

const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST ?? 'localhost',
  port: parseInt(process.env.DB_PORT ?? '3306', 10),
  username: process.env.DB_USERNAME ?? 'root',
  password: process.env.DB_PASSWORD ?? '',
  database: process.env.DB_DATABASE ?? 'citas_medicas',
  entities: [Especialidad, Sede, Medico, Cita, Usuario],
  synchronize: true,
  charset: 'utf8mb4',
});

// ─── Datos ────────────────────────────────────────────────────────────────────

const ESPECIALIDADES = [
  { nombre: 'Medicina General',   descripcion: 'Atención médica integral para todas las edades y patologías comunes.' },
  { nombre: 'Cardiología',        descripcion: 'Diagnóstico y tratamiento de enfermedades del corazón y sistema cardiovascular.' },
  { nombre: 'Pediatría',          descripcion: 'Atención médica especializada en niños y adolescentes.' },
  { nombre: 'Ginecología',        descripcion: 'Salud femenina, embarazo y aparato reproductor.' },
  { nombre: 'Dermatología',       descripcion: 'Diagnóstico y tratamiento de enfermedades de la piel, cabello y uñas.' },
  { nombre: 'Ortopedia',          descripcion: 'Lesiones y enfermedades del sistema musculoesquelético.' },
  { nombre: 'Neurología',         descripcion: 'Enfermedades del sistema nervioso central y periférico.' },
  { nombre: 'Oftalmología',       descripcion: 'Diagnóstico y tratamiento de enfermedades de los ojos.' },
];

const SEDES = [
  { nombre: 'Clínica Central',    direccion: 'Calle 100 # 15-30', ciudad: 'Bogotá',      telefono: '6017654321' },
  { nombre: 'Sede Norte',         direccion: 'Av. Suba # 115-20', ciudad: 'Bogotá',      telefono: '6018765432' },
  { nombre: 'Sede Chapinero',     direccion: 'Cra. 13 # 63-12',   ciudad: 'Bogotá',      telefono: '6015432100' },
  { nombre: 'Clínica Medellín',   direccion: 'Calle 10 # 32-45',  ciudad: 'Medellín',    telefono: '6044561234' },
  { nombre: 'Sede Laureles',      direccion: 'Cra. 76 # 39-20',   ciudad: 'Medellín',    telefono: '6045671234' },
];

// nombre, apellido, email, telefono, registroMedico, especialidadNombre, sedeNombre
const MEDICOS_DATA: [string, string, string, string, string, string, string][] = [
  // Medicina General — Central y Norte
  ['Carlos',    'Martínez',  'c.martinez@medicitas.com',   '3001111001', 'RM-COL-10001', 'Medicina General',   'Clínica Central'],
  ['Laura',     'Gómez',     'l.gomez@medicitas.com',      '3001111002', 'RM-COL-10002', 'Medicina General',   'Sede Norte'],
  ['Jorge',     'Rodríguez', 'j.rodriguez@medicitas.com',  '3001111003', 'RM-COL-10003', 'Medicina General',   'Sede Chapinero'],

  // Cardiología
  ['Andrés',    'Peña',      'a.pena@medicitas.com',       '3002222001', 'RM-COL-20001', 'Cardiología',        'Clínica Central'],
  ['Marcela',   'Torres',    'm.torres@medicitas.com',     '3002222002', 'RM-COL-20002', 'Cardiología',        'Clínica Medellín'],

  // Pediatría
  ['Sandra',    'López',     's.lopez@medicitas.com',      '3003333001', 'RM-COL-30001', 'Pediatría',          'Clínica Central'],
  ['Felipe',    'Castro',    'f.castro@medicitas.com',     '3003333002', 'RM-COL-30002', 'Pediatría',          'Sede Norte'],
  ['Valentina', 'Ríos',      'v.rios@medicitas.com',       '3003333003', 'RM-COL-30003', 'Pediatría',          'Clínica Medellín'],

  // Ginecología
  ['Patricia',  'Morales',   'p.morales@medicitas.com',    '3004444001', 'RM-COL-40001', 'Ginecología',        'Clínica Central'],
  ['Carolina',  'Vargas',    'c.vargas@medicitas.com',     '3004444002', 'RM-COL-40002', 'Ginecología',        'Sede Chapinero'],

  // Dermatología
  ['Ricardo',   'Herrera',   'r.herrera@medicitas.com',    '3005555001', 'RM-COL-50001', 'Dermatología',       'Sede Norte'],
  ['Diana',     'Salcedo',   'd.salcedo@medicitas.com',    '3005555002', 'RM-COL-50002', 'Dermatología',       'Clínica Medellín'],

  // Ortopedia
  ['Mauricio',  'Bermúdez',  'm.bermudez@medicitas.com',   '3006666001', 'RM-COL-60001', 'Ortopedia',          'Clínica Central'],
  ['Sebastián', 'Ortiz',     's.ortiz@medicitas.com',      '3006666002', 'RM-COL-60002', 'Ortopedia',          'Sede Laureles'],

  // Neurología
  ['Gloria',    'Mendoza',   'g.mendoza@medicitas.com',    '3007777001', 'RM-COL-70001', 'Neurología',         'Clínica Central'],
  ['Héctor',    'Jiménez',   'h.jimenez@medicitas.com',    '3007777002', 'RM-COL-70002', 'Neurología',         'Clínica Medellín'],

  // Oftalmología
  ['Natalia',   'Suárez',    'n.suarez@medicitas.com',     '3008888001', 'RM-COL-80001', 'Oftalmología',       'Sede Norte'],
  ['Camilo',    'Reyes',     'c.reyes@medicitas.com',      '3008888002', 'RM-COL-80002', 'Oftalmología',       'Sede Laureles'],
];

// ─── Runner ───────────────────────────────────────────────────────────────────

async function seed() {
  console.log('🌱  Conectando a la base de datos...');
  await AppDataSource.initialize();

  const espRepo     = AppDataSource.getRepository(Especialidad);
  const sedeRepo    = AppDataSource.getRepository(Sede);
  const medRepo     = AppDataSource.getRepository(Medico);
  const usuarioRepo = AppDataSource.getRepository(Usuario);

  // Limpiar desactivando FK checks para evitar conflictos de constraint
  console.log('🗑   Limpiando tablas...');
  const qr = AppDataSource.createQueryRunner();
  await qr.query('SET FOREIGN_KEY_CHECKS = 0');
  await qr.query('TRUNCATE TABLE citas');
  await qr.query('TRUNCATE TABLE medicos');
  await qr.query('TRUNCATE TABLE especialidades');
  await qr.query('TRUNCATE TABLE sedes');
  await qr.query('TRUNCATE TABLE usuarios');
  await qr.query('SET FOREIGN_KEY_CHECKS = 1');
  await qr.release();

  // ── Especialidades ────────────────────────────────────────────────────────
  console.log('📋  Insertando especialidades...');
  const especialidades = await espRepo.save(
    ESPECIALIDADES.map((e) => espRepo.create({ ...e, activo: true })),
  );
  const espMap = new Map(especialidades.map((e) => [e.nombre, e]));
  console.log(`    ✓ ${especialidades.length} especialidades`);

  // ── Sedes ─────────────────────────────────────────────────────────────────
  console.log('🏥  Insertando sedes...');
  const sedes = await sedeRepo.save(
    SEDES.map((s) => sedeRepo.create({ ...s, activo: true })),
  );
  const sedeMap = new Map(sedes.map((s) => [s.nombre, s]));
  console.log(`    ✓ ${sedes.length} sedes`);

  // ── Médicos ───────────────────────────────────────────────────────────────
  console.log('👨‍⚕️  Insertando médicos...');
  const medicos = MEDICOS_DATA.map(
    ([nombre, apellido, email, telefono, registroMedico, espNombre, sedeNombre]) => {
      const especialidad = espMap.get(espNombre);
      const sede = sedeMap.get(sedeNombre);

      if (!especialidad) throw new Error(`Especialidad no encontrada: ${espNombre}`);
      if (!sede)         throw new Error(`Sede no encontrada: ${sedeNombre}`);

      return medRepo.create({ nombre, apellido, email, telefono, registroMedico, especialidad, sede, activo: true });
    },
  );
  await medRepo.save(medicos);
  console.log(`    ✓ ${medicos.length} médicos`);

  // ── Usuarios ──────────────────────────────────────────────────────────────
  console.log('👤  Insertando usuarios...');
  const adminHash = await bcrypt.hash('admin123', 10);
  const userHash  = await bcrypt.hash('user123', 10);
  const usuarios = await usuarioRepo.save([
    usuarioRepo.create({
      nombre: 'Administrador QSC',
      email: 'admin@medicitas.com',
      password: adminHash,
      telefono: '573001234567',
      rol: Rol.ADMIN,
      activo: true,
    }),
    usuarioRepo.create({
      nombre: 'Usuario Demo',
      email: 'demo@medicitas.com',
      password: userHash,
      telefono: '573009876543',
      rol: Rol.USER,
      activo: true,
    }),
  ]);
  console.log(`    ✓ ${usuarios.length} usuarios`);
  console.log('    Admin  → admin@medicitas.com  / admin123');
  console.log('    Demo   → demo@medicitas.com   / user123');

  await AppDataSource.destroy();

  console.log('\n✅  Seed completado exitosamente.');
  console.log(`    Especialidades : ${especialidades.length}`);
  console.log(`    Sedes          : ${sedes.length}`);
  console.log(`    Médicos        : ${medicos.length}`);
  console.log(`    Usuarios       : ${usuarios.length}`);
}

seed().catch((err) => {
  console.error('❌  Error en el seed:', err.message);
  process.exit(1);
});
